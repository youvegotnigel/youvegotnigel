import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grade, trophies } from './trophies.mjs';

const commits = [4000, 2000, 1000, 500, 200, 100, 10, 1];

test('a grade starts exactly at its threshold', () => {
  assert.equal(grade(2000, commits).rank, 'SS');
  assert.equal(grade(1999, commits).rank, 'S');
  assert.equal(grade(0, commits), null);
});

test('progress runs from this grade to the next, and the top grade is full', () => {
  assert.equal(grade(3000, commits).progress, 0.5);
  assert.equal(grade(9000, commits).progress, 1);
});

test('only grades of A or better are shown, best first', () => {
  const data = { repos: 75, commits: 2556, pullRequests: 229, issues: 20, stars: 10, followers: 19 };
  assert.deepEqual(trophies(data).map((x) => `${x.label} ${x.rank}`), ['Repositories SSS', 'Commits SS', 'Pull requests S', 'Issues A']);
});
