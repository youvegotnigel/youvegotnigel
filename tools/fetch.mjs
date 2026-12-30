// Refreshes data.json from the GitHub GraphQL API: GITHUB_TOKEN=... npm run fetch
import { readFileSync, writeFileSync } from 'node:fs';
import { LANGUAGE_COLOURS, USER } from './config.mjs';
import { profileViews } from './views.mjs';

const query = async (body, variables = {}) => {
  const response = await fetch(process.env.GITHUB_GRAPHQL_URL ?? 'https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: body, variables: { login: USER, ...variables } }),
  });
  const result = await response.json();
  if (!response.ok || result.errors) throw new Error(`GitHub API ${response.status}: ${JSON.stringify(result.errors ?? result)}`);
  return result.data.user;
};

const CALENDAR = 'contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }';
const flatten = (collection) => collection.contributionCalendar.weeks
  .flatMap((week) => week.contributionDays)
  .map((day) => ({ date: day.date, count: day.contributionCount }));

const user = await query(`query($login: String!) {
  user(login: $login) {
    pullRequests { totalCount }
    issues { totalCount }
    followers { totalCount }
    repositoriesContributedTo(contributionTypes: [COMMIT, ISSUE, PULL_REQUEST, REPOSITORY]) { totalCount }
    contributionsCollection { contributionYears }
  }
}`);

const repos = [];
let cursor = null;
do {
  const { repositories } = await query(`query($login: String!, $cursor: String) {
    user(login: $login) {
      repositories(first: 100, after: $cursor, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
        pageInfo { hasNextPage endCursor }
        nodes { stargazerCount primaryLanguage { name } }
      }
    }
  }`, { cursor });
  repos.push(...repositories.nodes);
  cursor = repositories.pageInfo.hasNextPage ? repositories.pageInfo.endCursor : null;
} while (cursor);

const years = [...user.contributionsCollection.contributionYears].sort();
const history = [];
let commits = 0;
let total = 0;
for (const year of years) {
  const { contributionsCollection: c } = await query(`query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) { contributionsCollection(from: $from, to: $to) { totalCommitContributions ${CALENDAR} } }
  }`, { from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` });
  commits += c.totalCommitContributions;
  total += c.contributionCalendar.totalContributions;
  history.push(...flatten(c));
}

let run = 0;
let longestStreak = 0;
for (const { count } of history) {
  run = count > 0 ? run + 1 : 0;
  longestStreak = Math.max(longestStreak, run);
}

const counts = Map.groupBy(repos, ({ primaryLanguage }) =>
  (primaryLanguage && primaryLanguage.name in LANGUAGE_COLOURS ? primaryLanguage.name : 'Other'));
const languages = [...counts].map(([name, list]) => [name, list.length])
  .sort((a, b) => (a[0] === 'Other') - (b[0] === 'Other') || b[1] - a[1]);

const file = new URL('./data.json', import.meta.url);
const previous = JSON.parse(readFileSync(file, 'utf8'));
const data = {
  total, since: years[0], longestStreak, commits,
  pullRequests: user.pullRequests.totalCount,
  issues: user.issues.totalCount,
  followers: user.followers.totalCount,
  stars: repos.reduce((sum, repo) => sum + repo.stargazerCount, 0),
  repos: repos.length,
  contributedTo: user.repositoriesContributedTo.totalCount,
  views: await profileViews(previous.views),
  languages,
};
writeFileSync(file, `${JSON.stringify(data)}\n`);
console.log(`${data.total} contributions, ${data.repos} repos, longest streak ${data.longestStreak} days`);
