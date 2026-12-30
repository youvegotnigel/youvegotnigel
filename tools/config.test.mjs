import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LAYERS, REPOS } from './config.mjs';

test('every layer a repo claims is a known layer', () => {
  for (const { name, covers = [] } of REPOS) for (const layer of covers) assert.ok(LAYERS.includes(layer), `${name}: ${layer}`);
});
