// Small SVG toolkit: themes, outlined text, boxes and icons.
import { readFileSync } from 'node:fs';
import * as fontkit from 'fontkit';
import * as icons from 'simple-icons';

export const THEMES = {
  light: {
    mode: 0,
    line: '#d1d9e0', text: '#1d1d1f', soft: '#6e6e73', idle: '#ebedf0', accent: '#28a745',
    greens: ['#a6e3b5', '#5fc97c', '#2fa84f', '#1b7f39'],
  },
  dark: {
    mode: 1,
    line: '#3d444d', text: '#f5f5f7', soft: '#a1a1a6', idle: '#262b32', accent: '#30d158',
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

/** A logo file from tools/logos, embedded so the widget stays a single file. */
export const logo = (file, x, y, size) => {
  const source = readFileSync(new URL(`./logos/${file}`, import.meta.url));
  const place = `x="${round(x)}" y="${round(y)}" width="${size}" height="${size}"`;
  if (!file.endsWith('.svg')) return `<image ${place} href="data:image/${file.endsWith('.png') ? 'png' : 'jpeg'};base64,${source.toString('base64')}"/>`;
  const [, tag, inner] = source.toString('utf8').match(/<svg([^>]*)>([\s\S]*)<\/svg>/);
  // Logos share one document, so their gradient ids are prefixed to keep them apart.
  const prefix = file.replace(/\W/g, '');
  const unique = inner.replace(/>\s+</g, '><').trim().replaceAll('xlink:href=', 'href=')
    .replace(/\bid="/g, `id="${prefix}-`).replace(/url\(#/g, `url(#${prefix}-`).replace(/href="#/g, `href="#${prefix}-`);
  return `<svg ${place} viewBox="${tag.match(/viewBox="([^"]+)"/)[1]}" fill="none">${unique}</svg>`;
};

/** A widget on a transparent background, so it sits directly on the page. */
export const canvas = (w, h, label, body, css = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${label}</title>`
  + `${css ? `<style>${css}</style>` : ''}${body}</svg>\n`;

/** Darken a hex colour: 1 keeps it, 0 is black. */
export const shade = (hex, amount) =>
  `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * amount).toString(16).padStart(2, '0')).join('')}`;
