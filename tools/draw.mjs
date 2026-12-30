// Small SVG toolkit: themes, outlined text, boxes and icons.
import { readFileSync } from 'node:fs';
import * as fontkit from 'fontkit';
import * as icons from 'simple-icons';

export const THEMES = {
  light: {
    card: '#f5f5f7', raised: '#ffffff', text: '#1d1d1f', soft: '#6e6e73', idle: '#e3e3e8', accent: '#28a745',
    greens: ['#a6e3b5', '#5fc97c', '#2fa84f', '#1b7f39'],
  },
  dark: {
    card: '#1d1d1f', raised: '#2c2c2e', text: '#f5f5f7', soft: '#a1a1a6', idle: '#333336', accent: '#30d158',
    greens: ['#1c5a30', '#23893f', '#2bb550', '#4be374'],
  },
};

const font = (path) => fontkit.create(readFileSync(new URL(`./node_modules/inter-ui/${path}`, import.meta.url)));
const FONTS = { display: font('display/InterDisplay-SemiBold.woff2'), body: font('web/Inter-Medium.woff2') };

export const round = (n) => Math.round(n * 100) / 100;

export const measure = (value, { face = 'body', size = 16, track = -0.008 } = {}) => {
  const f = FONTS[face];
  const scale = size / f.unitsPerEm;
  const run = f.layout(value);
  let x = 0;
  const d = run.glyphs.map((glyph, i) => {
    const position = run.positions[i];
    const path = glyph.path.scale(scale, -scale).translate(x + position.xOffset * scale, 0).toSVG();
    x += position.xAdvance * scale + track * size;
    return path.replace(/-?\d+\.\d+/g, (n) => String(round(Number(n))));
  }).join('');
  return { d, width: x };
};

/** Text drawn as outlines, so it looks the same on every device. */
export const text = (value, x, y, fill, options = {}) => {
  const { d, width } = measure(String(value), options);
  const shift = { middle: width / 2, end: width }[options.anchor] ?? 0;
  return `<path transform="translate(${round(x - shift)} ${round(y)})" fill="${fill}" d="${d}"/>`;
};

export const title = (value, x, y, fill, size, anchor) => text(value, x, y, fill, { face: 'display', size, track: -0.018, anchor });

export const box = (x, y, w, h, r, fill) =>
  `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="${r}" fill="${fill}"/>`;

export const icon = (key, x, y, size, fill) => {
  if (!icons[key]) throw new Error(`Unknown icon: ${key}`);
  return `<path transform="translate(${x} ${y}) scale(${size / 24})" fill="${fill}" d="${icons[key].path}"/>`;
};

/** A card. The 6px outer gutter spaces neighbours in the README. */
export const card = (w, h, label, theme, body, css = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${label}</title>`
  + `${css ? `<style>${css}</style>` : ''}${box(6, 6, w - 12, h - 12, 26, theme.card)}${body}</svg>\n`;

/** Darken a hex colour: 1 keeps it, 0 is black. */
export const shade = (hex, amount) =>
  `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * amount).toString(16).padStart(2, '0')).join('')}`;
