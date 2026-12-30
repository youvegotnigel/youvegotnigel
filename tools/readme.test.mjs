import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// For visitors with a fixed dark theme, GitHub makes every source containing "prefers-color-scheme: dark"
// match at any width. Phone sources leave out the space, so GitHub skips them and they stay phone-only.
test('phone images do not take over for visitors with a fixed GitHub theme', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const phoneRules = [...readme.matchAll(/media="(\(max-width[^"]*)"/g)].map(([, media]) => media);
  assert.ok(phoneRules.length > 0);
  for (const media of phoneRules) assert.doesNotMatch(media, /prefers-color-scheme: (dark|light)/);
});
