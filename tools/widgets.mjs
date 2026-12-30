import { HERO, LANGUAGE_COLOURS, LAYERS, REPOS, SONG, TOOLS } from './config.mjs';
import { box, canvas, icon, logo, measure, round, text, title } from './draw.mjs';
import { trophies } from './trophies.mjs';

const number = (n) => n.toLocaleString('en-US');

export const hero = (t, { w, h, nameSize, lineSize, nameY, lineY }) => {
  const total = 13;
  const slot = 100 / HERO.lines.length;
  const css = [];
  const lines = HERO.lines.map((line, i) => {
    const last = i === HERO.lines.length - 1;
    const width = round(measure(line, { size: lineSize }).width + 4);
    const left = round((w - width) / 2);
    const from = round(i * slot);
    const typed = round(from + slot * 0.42);
    const gone = round(from + slot * 0.97);
    const before = i === 0 ? '' : `0%,${round(from - 0.01)}%{opacity:0}`;
    // Typing: a clip window slides right while the text inside slides back, so the text stays put.
    const slide = (name, x) => `@keyframes ${name}${i}{0%,${from}%{transform:translateX(${x}px);animation-timing-function:steps(${line.length})}${typed}%,100%{transform:translateX(0)}}`;
    css.push(
      `.l${i}{opacity:${last ? 1 : 0};animation:o${i} ${total}s linear both}.w${i}{animation:w${i} ${total}s linear both}.t${i}{animation:t${i} ${total}s linear both}`,
      `@keyframes o${i}{${before}${from}%{opacity:1}${last ? '100%{opacity:1}' : `${gone}%{opacity:1}${round(gone + 0.01)}%,100%{opacity:0}`}}`,
      slide('w', -width), slide('t', width),
    );
    return `<clipPath id="k${i}"><rect x="${left}" y="${lineY - lineSize * 1.2}" width="${width}" height="${lineSize * 1.7}"/></clipPath>`
      + `<g class="l${i}"><g class="w${i}"><g clip-path="url(#k${i})"><g class="t${i}">${text(line, left, lineY, t.soft, { size: lineSize })}</g></g>`
      + `${box(left + width, lineY - lineSize * 0.86, 1.5, lineSize * 1.08, 0.75, t.accent)}</g></g>`;
  }).join('');
  css.push('@media (prefers-reduced-motion:reduce){g{animation:none!important}}');
  return canvas(w, h, `${HERO.name}. ${HERO.lines.join('. ')}.`,
    title(HERO.name, w / 2, nameY, t.text, nameSize, 'middle') + lines, css.join(''));
};

/** Trophies for GitHub totals, each with a thin bar showing progress to the next grade. */
export const trophyRow = (t, d, { w, cols }) => {
  const won = trophies(d);
  const perRow = Math.min(cols, won.length);
  const cell = Math.min(150, w / perRow);
  const row = 128;
  const cups = won.map(({ label, value, rank, progress }, i) => {
    const r = Math.floor(i / perRow);
    const inRow = Math.min(perRow, won.length - r * perRow);
    const cx = w / 2 + (i % perRow - (inRow - 1) / 2) * cell;
    const y = r * row;
    const metal = rank.startsWith('S') ? t.gold : t.silver;
    return `<g transform="translate(${round(cx - 28)} ${y + 4})" fill="${metal}"><path d="M11 9H4v6c0 8 5 13 12 14M45 9h7v6c0 8-5 13-12 14" fill="none" stroke="${metal}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
      + '<path d="M11 4h34v17c0 11-7 18-17 18S11 32 11 21ZM25.5 38h5v9h-5ZM19 46h18a2 2 0 0 1 2 2v4H17v-4a2 2 0 0 1 2-2Z"/></g>'
      + title(rank, cx, y + 28, t.engraving, 14, 'middle')
      + text(label, cx, y + 80, t.text, { size: 13, anchor: 'middle' }) + text(number(value), cx, y + 98, t.soft, { size: 12.5, anchor: 'middle' })
      + box(cx - 30, y + 108, 60, 3, 1.5, t.idle) + box(cx - 30, y + 108, Math.max(3, 60 * progress), 3, 1.5, metal);
  }).join('');
  const h = Math.ceil(won.length / perRow) * row + 24;
  const caption = `${number(d.total)} contributions since ${d.since}, longest streak ${d.longestStreak} days`;
  return canvas(w, h, `${won.map((x) => `${x.label} ${number(x.value)}, grade ${x.rank}`).join('. ')}. ${caption}`,
    cups + text(caption, w / 2, h - 8, t.soft, { size: 12.5, anchor: 'middle' }));
};

/** Public repos by language, as one thin bar. */
export const languages = (t, d, { w, legendCols }) => {
  const inner = w - 12;
  const sum = d.languages.reduce((all, [, n]) => all + n, 0);
  const colour = (name) => LANGUAGE_COLOURS[name] ?? LANGUAGE_COLOURS.Other;
  let x = 6;
  const bar = d.languages.map(([name, n]) => {
    const width = (n / sum) * inner;
    const part = box(x, 6, width - 2, 6, 3, colour(name));
    x += width;
    return part;
  }).join('');
  const cell = inner / legendCols;
  const legend = d.languages.map(([name, n], i) => {
    const y = 34 + Math.floor(i / legendCols) * 20;
    const label = `${name} ${n}`;
    const left = 6 + (i % legendCols) * cell + (cell - measure(label, { size: 12.5 }).width - 13) / 2;
    return `<circle cx="${round(left + 4)}" cy="${y - 4.5}" r="4" fill="${colour(name)}"/>` + text(label, left + 13, y, t.soft, { size: 12.5 });
  }).join('');
  return canvas(w, 22 + Math.ceil(d.languages.length / legendCols) * 20, `Public repos by language: ${d.languages.map((l) => l.join(' ')).join(', ')}`, bar + legend);
};

const wordmark = (t, parts, cx, y) => {
  const options = { face: 'display', size: 19 };
  let x = cx - parts.reduce((sum, [part]) => sum + measure(part, options).width, 0) / 2;
  return parts.map(([part, colour]) => {
    const drawn = text(part, x, y, colour ?? t.text, options);
    x += measure(part, options).width;
    return drawn;
  }).join('');
};

/** Logos in brand colours with the name underneath; a short last row is centred. */
export const tools = (t, { cols, size, cell, row }) => {
  const pick = (value) => (Array.isArray(value) ? value[t.mode] : value);
  const rows = Math.ceil(TOOLS.length / cols);
  return canvas(cols * cell, rows * row, `Tools: ${TOOLS.map((tool) => tool.label).join(', ')}`, TOOLS.map((tool, i) => {
    const r = Math.floor(i / cols);
    const inRow = Math.min(cols, TOOLS.length - r * cols);
    const cx = ((cols - inRow) / 2 + (i % cols) + 0.5) * cell;
    const cy = r * row + 8 + size / 2;
    const name = text(tool.label, cx, r * row + size + 28, t.soft, { size: 12, anchor: 'middle' });
    if (tool.wordmark) return wordmark(t, tool.wordmark, cx, cy + 6.5) + name;
    const full = size * (tool.scale ?? 1);
    if (tool.logo) return logo(pick(tool.logo), cx - full / 2, cy - full / 2, full) + name;
    return icon(tool.icon, round(cx - full / 2), round(cy - full / 2), full, pick(tool.colour)) + name;
  }).join(''));
};

export const repo = (t, { name, lines, lang }) => canvas(390, 96, `${name}: ${lines.join(' ')}`,
  `<rect x="6.5" y="4.5" width="377" height="87" rx="8" fill="none" stroke="${t.line}"/>`
  + title(name, 20, 28, t.text, 15) + lines.map((l, i) => text(l, 20, 52 + i * 19, t.soft, { size: 13 })).join('')
  + text(lang, 370, 28, t.soft, { size: 12, anchor: 'end' })
  + `<circle cx="${round(362 - measure(lang, { size: 12 }).width)}" cy="24" r="4" fill="${LANGUAGE_COLOURS[lang]}"/>`);

const covering = REPOS.filter((r) => r.covers);

/** Which test layers each framework covers, as a dot grid. Narrow versions slant the headings to fit. */
export const coverage = (t, { w, nameWidth, top, size, slant }) => {
  const rowHeight = 32;
  const cell = (w - 12 - nameWidth) / LAYERS.length;
  const cx = (i) => round(6 + nameWidth + (i + 0.5) * cell);
  const heads = LAYERS.map((layer, i) => (slant
    ? `<g transform="translate(${cx(i)} ${top - 9}) rotate(-45)">${text(layer, 0, 0, t.soft, { size })}</g>`
    : text(layer, cx(i), 16, t.soft, { size, anchor: 'middle' }))).join('');
  const rows = covering.map(({ name, covers }, r) => {
    const y = top + r * rowHeight;
    return box(6, y, w - 12, 1, 0, t.line) + text(name, 6, y + 21, t.text, { size: size + 0.5 })
      + LAYERS.map((layer, i) => (covers.includes(layer) ? `<circle cx="${cx(i)}" cy="${y + 16.5}" r="5" fill="${t.accent}"/>` : '')).join('');
  }).join('');
  return canvas(w, top + covering.length * rowHeight + 4, coverageLabel, heads + rows);
};

const coverageLabel = covering.map(({ name, covers }) => `${name}: ${covers.join(', ')}`).join('. ');

const PLAYERS = {
  spotify: { label: 'Spotify', key: 'siSpotify', colour: ['#1AA34A', '#1ED760'] },
  youtube: { label: 'YouTube', key: 'siYoutube', colour: ['#FF0000', '#FF3B3B'] },
};

// The song card is three images side by side, because an image on GitHub can hold only one link.
// Each piece draws its own part of the outline, and the pieces meet edge to edge.
const outline = (t, d) => `<path d="${d}" fill="none" stroke="${t.line}"/>`;

const player = (t, { label, key, colour }, x, y, w) => {
  const left = x + (w - 22 - measure(label, { size: 13 }).width) / 2;
  return `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="30" rx="8" fill="none" stroke="${t.line}"/>`
    + icon(key, round(left), y + 8, 15, colour[t.mode]) + text(label, left + 22, y + 20, t.text, { size: 13 });
};

const track = (t, x, y, cover, size) => `<clipPath id="cover"><rect x="${x}" y="${y}" width="${cover}" height="${cover}" rx="6"/></clipPath>`
  + `<g clip-path="url(#cover)">${logo(SONG.cover, x, y, cover)}</g>`
  + text(SONG.name, x + cover + 12, y + cover / 2 - 3, t.text, { size }) + text(SONG.artist, x + cover + 12, y + cover / 2 + 17, t.soft, { size: size - 1 });

/** Desktop: one row. */
export const songPieces = {
  info: (t) => canvas(560, 76, `${SONG.name} by ${SONG.artist}`, outline(t, 'M560 4.5H14.5a8 8 0 0 0-8 8v51a8 8 0 0 0 8 8H560') + track(t, 18, 14, 48, 14)),
  spotify: (t) => canvas(104, 76, 'Play on Spotify', outline(t, 'M0 4.5H104M0 71.5H104') + player(t, PLAYERS.spotify, 0, 22, 96)),
  youtube: (t) => canvas(116, 76, 'Play on YouTube', outline(t, 'M0 4.5H101.5a8 8 0 0 1 8 8v51a8 8 0 0 1-8 8H0') + player(t, PLAYERS.youtube, 0, 22, 96)),
};

/**
 * Narrow screens: the song on top, both buttons below. The top piece is far wider than any screen and is
 * cropped to its centre, so it always fills the line and pushes the buttons underneath.
 */
export const songPiecesNarrow = {
  info: (t) => canvas(2000, 76, `${SONG.name} by ${SONG.artist}`, `<g transform="translate(856 0)">${outline(t, 'M.5 76V12.5a8 8 0 0 1 8-8h271a8 8 0 0 1 8 8V76')}${track(t, 13, 18, 44, 13)}</g>`)
    .replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" '),
  spotify: (t) => canvas(144, 50, 'Play on Spotify', outline(t, 'M.5 0V37.5a8 8 0 0 0 8 8H144') + player(t, PLAYERS.spotify, 13, 2, 126)),
  youtube: (t) => canvas(144, 50, 'Play on YouTube', outline(t, 'M143.5 0V37.5a8 8 0 0 1-8 8H0') + player(t, PLAYERS.youtube, 5, 2, 126)),
};

/** Profile views, outlined like the link buttons. */
export const views = (t, d) => {
  const size = 13;
  const label = 'Profile views';
  const count = number(d.views);
  const countX = 31 + measure(label, { size }).width + 7;
  const full = Math.ceil(countX + measure(count, { size }).width + 13);
  const eye = `<g transform="translate(12 13)" fill="none" stroke="${t.soft}" stroke-width="1.5"><path stroke-linejoin="round" d="M.8 7C2.3 4.2 4.5 2.7 7 2.7S11.7 4.2 13.2 7C11.7 9.8 9.5 11.3 7 11.3S2.3 9.8.8 7Z"/><circle cx="7" cy="7" r="1.9"/></g>`;
  return canvas(full, 40, `${label}: ${count}`, `<rect x="4.5" y="4.5" width="${full - 9}" height="31" rx="8" fill="none" stroke="${t.line}"/>`
    + eye + text(label, 31, 24.7, t.soft, { size }) + text(count, countX, 24.7, t.text, { size }));
};

/** A link button, outlined like the repo cards. */
export const link = (t, [key, label]) => {
  const size = 13;
  const full = Math.ceil(measure(label, { size }).width + 42);
  const globe = `<g transform="translate(12 13) scale(0.7)" fill="none" stroke="${t.soft}" stroke-width="2"><circle cx="10" cy="10" r="8.6"/><ellipse cx="10" cy="10" rx="3.8" ry="8.6"/><path d="M1.4 10h17.2"/></g>`;
  const bars = `<path transform="translate(12 13)" fill="none" stroke="${t.soft}" stroke-width="2" stroke-linecap="round" d="M2 13V8M7 13V2M12 13V5"/>`;
  const glyph = key === 'report' ? bars : key ? icon(key, 12, 13, 14, t.soft) : globe;
  return canvas(full, 40, label, `<rect x="4.5" y="4.5" width="${full - 9}" height="31" rx="8" fill="none" stroke="${t.line}"/>`
    + `${glyph}${text(label, 31, 24.7, t.text, { size })}`);
};
