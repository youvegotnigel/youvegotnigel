// Nightly test history, read from each repo's scheduled GitHub Actions runs.
import { REPOS, USER } from './config.mjs';

export const SHOWN = 30;

/** pass, fail, or none for runs that never gave a verdict (cancelled, skipped). */
export const verdict = (conclusion) => {
  if (conclusion === 'success') return 'pass';
  return ['failure', 'timed_out', 'startup_failure'].includes(conclusion) ? 'fail' : 'none';
};

/** Suites that ran in the week before `today`, so a paused schedule is never shown as current. */
export const activeSuites = (suites, today) => suites.filter(({ runs }) =>
  runs.length > 0 && (Date.parse(today) - Date.parse(runs.at(-1).date)) / 86_400_000 <= 7);

export const fetchNightly = async (token) => Promise.all(REPOS.filter((repo) => repo.nightly).map(async ({ name, nightly }) => {
  const url = `https://api.github.com/repos/${USER}/${name}/actions/workflows/${nightly}/runs?event=schedule&status=completed&per_page=${SHOWN}`;
  const response = await fetch(url, { headers: { accept: 'application/vnd.github+json', ...(token && { authorization: `Bearer ${token}` }) } });
  if (!response.ok) throw new Error(`GitHub API ${response.status} for ${name}`);
  const { workflow_runs: runs } = await response.json();
  // The API lists newest first; the chart reads left to right.
  return { name, runs: runs.map((run) => ({ date: run.created_at.slice(0, 10), result: verdict(run.conclusion) })).reverse() };
}));
