import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseViews, profileViews } from './views.mjs';

const badge = '<svg><text x="40" y="14">Profile views</text><text x="102" y="14">16,690</text></svg>';

test('the count is read from the counter badge', () => {
  assert.equal(parseViews(badge), 16690);
  assert.equal(parseViews('<svg><text>Profile views</text><text>7</text></svg>'), 7);
});

test('a badge without a plain count is rejected', () => {
  assert.throws(() => parseViews('<html>Service unavailable</html>'));
  assert.throws(() => parseViews('<svg><text>Profile views</text><text>16.7K</text></svg>'));
});

test('the last count is kept when the counter is down', async () => {
  assert.equal(await profileViews(100, async () => { throw new Error('timeout'); }), 100);
  assert.equal(await profileViews(100, async () => new Response('', { status: 503 })), 100);
  assert.equal(await profileViews(100, async () => new Response(badge)), 16690);
});

test('the README still loads the counter, or views stop being counted', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(readme, /<img src="https:\/\/komarev\.com\/ghpvc\/\?username=youvegotnigel[^"]*" width="1" height="1" alt="">/);
});
