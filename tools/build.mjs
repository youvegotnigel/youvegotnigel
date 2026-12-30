// Draws every widget in light and dark: npm run build
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { LINKS, REPORTS, REPOS } from './config.mjs';
import { THEMES } from './draw.mjs';
import * as widgets from './widgets.mjs';

const data = JSON.parse(readFileSync(new URL('./data.json', import.meta.url), 'utf8'));

const files = {
  hero: (t) => widgets.hero(t, { w: 780, h: 84, nameSize: 32, lineSize: 16, nameY: 36, lineY: 68 }),
  'hero-mobile': (t) => widgets.hero(t, { w: 390, h: 84, nameSize: 30, lineSize: 16, nameY: 36, lineY: 68 }),
  skyline: (t) => widgets.skyline(t, data, { w: 780, h: 210, weeks: 53, period: 'year', ax: 13, ay: 1.8, bx: 10, by: 4, x0: 6, y0: 160, tall: 46 }),
  'skyline-mobile': (t) => widgets.skyline(t, data, { w: 390, h: 220, weeks: 26, period: 'six months', ax: 11.8, ay: 2.4, bx: 9.4, by: 4.4, x0: 6, y0: 156, tall: 40 }),
  stats: (t) => widgets.stats(t, data, { w: 780, legendCols: 6 }),
  'stats-mobile': (t) => widgets.stats(t, data, { w: 390, legendCols: 3 }),
  tools: (t) => widgets.tools(t, { cols: 7, size: 44, cell: 104, row: 92 }),
  'tools-mobile': (t) => widgets.tools(t, { cols: 4, size: 44, cell: 88, row: 92 }),
  song: (t) => widgets.song(t, { w: 780, h: 76, cover: 48, slim: true }),
  'song-mobile': (t) => widgets.song(t, { w: 390, h: 96, cover: 64, slim: false }),
  coverage: (t) => widgets.coverage(t, { w: 780 }),
  'coverage-mobile': (t) => widgets.coverageList(t, { w: 390 }),
  ...Object.fromEntries(REPOS.map((r) => [`repo-${r.file}`, (t) => widgets.repo(t, r)])),
  ...Object.fromEntries([...LINKS, ...REPORTS].map((l) => [`link-${l[2]}`, (t) => widgets.link(t, l)])),
};

const out = new URL('../assets/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const [name, draw] of Object.entries(files)) {
  for (const [theme, tokens] of Object.entries(THEMES)) writeFileSync(new URL(`${name}-${theme}.svg`, out), draw(tokens));
}
