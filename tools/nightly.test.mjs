import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LAYERS, REPOS } from './config.mjs';
import { THEMES } from './draw.mjs';
import { activeSuites, verdict } from './nightly.mjs';
import { nightly } from './widgets.mjs';

const suite = (name, ...runs) => ({ name, runs: runs.map(([date, result]) => ({ date, result })) });

test('only success counts as a pass, and a cancelled run is not a failure', () => {
  assert.deepEqual(['success', 'failure', 'timed_out', 'cancelled'].map(verdict), ['pass', 'fail', 'fail', 'none']);
});

test('a suite that stopped running is hidden', () => {
  const suites = [suite('live', ['2027-01-09', 'pass']), suite('paused', ['2026-09-10', 'pass']), suite('empty')];
  assert.deepEqual(activeSuites(suites, '2027-01-10').map((s) => s.name), ['live']);
});

test('the chart states failures in its total', () => {
  const data = { days: [{ date: '2027-01-10' }], nightly: [suite('live', ['2027-01-08', 'fail'], ['2027-01-09', 'pass'])] };
  assert.match(nightly(THEMES.light, data, { w: 780, stacked: false }), /live: 1 of 2 passed/);
});

test('every layer a repo claims is a known layer', () => {
  for (const { name, covers = [] } of REPOS) for (const layer of covers) assert.ok(LAYERS.includes(layer), `${name}: ${layer}`);
});
