// Draws every widget in light and dark: npm run build
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { LINKS, REPOS } from './config.mjs';
import { THEMES } from './draw.mjs';
import * as widgets from './widgets.mjs';

const data = JSON.parse(readFileSync(new URL('./data.json', import.meta.url), 'utf8'));

const files = {
  hero: (t) => widgets.hero(t, { w: 780, h: 200, nameSize: 58, lineSize: 24, nameY: 98, lineY: 147 }),
  'hero-mobile': (t) => widgets.hero(t, { w: 390, h: 170, nameSize: 39, lineSize: 17.5, nameY: 82, lineY: 122 }),
  skyline: (t) => widgets.skyline(t, data, { w: 780, h: 420, weeks: 53, period: 'year', ax: 11.6, ay: 3.9, bx: 14, by: 7.4, x0: 34, y0: 330, tall: 88 }),
  'skyline-mobile': (t) => widgets.skyline(t, data, { w: 390, h: 390, weeks: 26, period: 'six months', ax: 10, ay: 4.4, bx: 9.4, by: 6.6, x0: 32, y0: 282, tall: 76 }),
  stats: (t) => widgets.stats(t, data),
  streak: (t) => widgets.streak(t, data),
  languages: (t) => widgets.languages(t, data),
  rhythm: (t) => widgets.rhythm(t, data),
  dock: (t) => widgets.dock(t, { w: 780, cols: 8, size: 58, rowHeight: 104 }),
  'dock-mobile': (t) => widgets.dock(t, { w: 390, cols: 4, size: 58, rowHeight: 104 }),
  ...Object.fromEntries(REPOS.map((r) => [`repo-${r.file}`, (t) => widgets.repo(t, r)])),
  ...Object.fromEntries(LINKS.map((l) => [`link-${l[2]}`, (t) => widgets.link(t, l)])),
};

const out = new URL('../assets/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const [name, draw] of Object.entries(files)) {
  for (const [theme, tokens] of Object.entries(THEMES)) writeFileSync(new URL(`${name}-${theme}.svg`, out), draw(tokens));
}
