// Draws every widget in light and dark: npm run build
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { LINKS, REPORTS, REPOS } from './config.mjs';
import { THEMES } from './draw.mjs';
import * as widgets from './widgets.mjs';

const data = JSON.parse(readFileSync(new URL('./data.json', import.meta.url), 'utf8'));

// Both pieces of the song card must fit side by side on wide screens (780 in total). On smaller screens
// each is over half the README's width, so they always stack. README.md switches between them at 1249px.
const SONG_WIDE = { w: 780, h: 76, cover: 48, slim: true, cut: 622 };
const SONG_NARROW = { w: 410, h: 178, cover: 64, slim: false, cut: 127 };

const files = {
  hero: (t) => widgets.hero(t, { w: 780, h: 84, nameSize: 32, lineSize: 16, nameY: 36, lineY: 68 }),
  'hero-mobile': (t) => widgets.hero(t, { w: 390, h: 84, nameSize: 30, lineSize: 16, nameY: 36, lineY: 68 }),
  trophies: (t) => widgets.trophyRow(t, data, { w: 780, cols: 6 }),
  'trophies-mobile': (t) => widgets.trophyRow(t, data, { w: 390, cols: 4 }),
  languages: (t) => widgets.languages(t, data, { w: 780, legendCols: 6 }),
  'languages-mobile': (t) => widgets.languages(t, data, { w: 390, legendCols: 3 }),
  views: (t) => widgets.views(t, data),
  tools: (t) => widgets.tools(t, { cols: 7, size: 44, cell: 104, row: 92 }),
  'tools-mobile': (t) => widgets.tools(t, { cols: 4, size: 44, cell: 88, row: 92 }),
  'song-youtube': (t) => widgets.song(t, SONG_WIDE),
  'song-youtube-music': (t) => widgets.song(t, { ...SONG_WIDE, second: true }),
  'song-youtube-mobile': (t) => widgets.song(t, SONG_NARROW),
  'song-youtube-music-mobile': (t) => widgets.song(t, { ...SONG_NARROW, second: true }),
  coverage: (t) => widgets.coverage(t, { w: 780, nameWidth: 220, top: 30, size: 12.5, slant: false }),
  'coverage-mobile': (t) => widgets.coverage(t, { w: 390, nameWidth: 184, top: 66, size: 11.5, slant: true }),
  ...Object.fromEntries(REPOS.map((r) => [`repo-${r.file}`, (t) => widgets.repo(t, r)])),
  ...Object.fromEntries([...LINKS, ...REPORTS].map((l) => [`link-${l[2]}`, (t) => widgets.link(t, l)])),
};

const out = new URL('../assets/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const [name, draw] of Object.entries(files)) {
  for (const [theme, tokens] of Object.entries(THEMES)) writeFileSync(new URL(`${name}-${theme}.svg`, out), draw(tokens));
}
