// Trophy grades. Same scale as github.com/ryo-ma/github-profile-trophy.
const GRADES = ['SSS', 'SS', 'S', 'AAA', 'AA', 'A', 'B', 'C'];
const SCALES = [
  ['repos', 'Repositories', [50, 45, 40, 35, 30, 20, 10, 1]],
  ['commits', 'Commits', [4000, 2000, 1000, 500, 200, 100, 10, 1]],
  ['pullRequests', 'Pull requests', [1000, 500, 200, 100, 50, 20, 10, 1]],
  ['issues', 'Issues', [1000, 500, 200, 100, 50, 20, 10, 1]],
  ['stars', 'Stars', [2000, 700, 200, 100, 50, 30, 10, 1]],
  ['followers', 'Followers', [1000, 400, 200, 100, 50, 20, 10, 1]],
];

/** The grade for a value, and how far it is towards the next one (0 to 1). */
export const grade = (value, scale) => {
  const i = scale.findIndex((needed) => value >= needed);
  if (i === -1) return null;
  return { rank: GRADES[i], progress: i === 0 ? 1 : (value - scale[i]) / (scale[i - 1] - scale[i]) };
};

/** Trophies graded A or better, best first. */
export const trophies = (data) => SCALES
  .map(([key, label, scale]) => ({ label, value: data[key], ...grade(data[key], scale) }))
  .filter(({ rank }) => rank && GRADES.indexOf(rank) <= GRADES.indexOf('A'))
  .sort((a, b) => GRADES.indexOf(a.rank) - GRADES.indexOf(b.rank));
