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

const NOTES = [
  'M7.1 1v12a3.6 2.8 0 1 1-1.5-2.3V1ZM7.1 1c.6 2.8 4 3.2 3.3 7-.7-1.9-1.9-2.5-3.3-2.800Z',
  'M4.6 2.5 13.6 1v10.500a3 2.4 0 1 1-1.4-2V4.600L6 5.700v7.300a3 2.4 0 1 1-1.4-2Z',
];

/** Desktop: a record spins behind the cover and notes drift from the title to the button. */
const songWide = (t, { h, cover, red, button }) => {
  const middle = h / 2;
  const disc = 18 + cover + 2;
  const record = `<g class="v" style="transform-origin:${disc}px ${middle}px"><circle cx="${disc}" cy="${middle}" r="22" fill="#17171a" stroke="${t.line}"/>`
    + [18, 14.5, 11].map((r) => `<circle cx="${disc}" cy="${middle}" r="${r}" fill="none" stroke="#3a3a40"/>`).join('')
    + `<path d="M${disc} ${middle}l20.4-8.2a22 22 0 0 1 0 16.4l-40.8-16.4a22 22 0 0 0 0 16.4Z" fill="#fff" opacity=".14"/>`
    + `<circle cx="${disc}" cy="${middle}" r="7" fill="#F08A4B"/><circle cx="${disc}" cy="${middle}" r="1.5" fill="#17171a"/></g>`;

  const left = disc + 22 + 14;
  const from = left + Math.max(measure(SONG.name, { size: 14 }).width, measure(SONG.artist, { size: 13 }).width) + 18;
  const to = 522 - 24;
  const count = 5;
  const seconds = 12;
  const colours = [t.mode ? '#8F72E8' : '#7B5BD6', '#F08A4B', red];
  // Each note is placed where it starts, so the notes are still spread out when motion is turned off.
  const notes = Array.from({ length: count }, (_, i) => {
    const part = (i + 0.5) / count;
    const x = round(from + part * (to - from));
    return `<g transform="translate(${x} ${middle - 8 + (i % 2 ? 7 : -7)})"><g class="n" style="--a:${round(from - x)}px;--b:${round(to - x)}px;animation-delay:-${round(part * seconds)}s">`
      + `<path class="u" style="animation-delay:-${round((i * 0.7) % 3.2)}s" fill="${colours[i % 3]}" d="${NOTES[i % 2]}"/></g></g>`;
  }).join('');
  const css = `.v{animation:v 5s linear infinite}@keyframes v{to{transform:rotate(360deg)}}.n{animation:n ${seconds}s linear infinite}`
    + '@keyframes n{from{transform:translateX(var(--a));opacity:0}10%,90%{opacity:1}to{transform:translateX(var(--b));opacity:0}}'
    + '.u{animation:u 1.6s ease-in-out infinite alternate}@keyframes u{from{transform:translateY(-4px)}to{transform:translateY(4px)}}'
    + '@media (prefers-reduced-motion:reduce){.v,.n,.u{animation:none}}';
  return { css, behind: record, details: text(SONG.name, left, 35, t.text, { size: 14 }) + text(SONG.artist, left, 55, t.soft, { size: 13 }) + notes + button('siYoutube', 'YouTube', 522, 22, 96) };
};

/** Phones and tablets: a compact card with small sound bars that move gently. */
const songNarrow = (t, { w, cover, red, button }) => {
  const left = 18 + cover + 14;
  const bars = [7, 13, 9, 14].map((height, i) =>
    `<g class="b" style="animation-delay:-${round((i * 0.37) % 1.2)}s">${box(w - 36 + i * 5, 31 - height, 3, height, 1.5, red)}</g>`).join('');
  const css = '.b{animation:e 1.2s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:bottom}@keyframes e{from{transform:scaleY(.3)}to{transform:scaleY(1)}}@media (prefers-reduced-motion:reduce){.b{animation:none}}';
  return { css, behind: '', details: text(SONG.label, left, 30, red, { size: 12 }) + text(SONG.name, left, 53, t.text, { size: 14 }) + text(SONG.artist, left, 73, t.soft, { size: 13 }) + bars + button('siYoutube', 'YouTube', 18, 92, w - 36) };
};

/**
 * The song card. An image on GitHub can hold only one link, so the card is cut in two at `cut`:
 * the first piece opens YouTube and the second, with its own button, opens YouTube Music.
 */
export const song = (t, { w, h, cover, slim, cut, second }) => {
  const red = t.mode ? '#FF3B3B' : '#FF0000';
  const button = (key, label, x, y, width) => {
    const start = x + (width - 22 - measure(label, { size: 13 }).width) / 2;
    return `<rect x="${x + 0.5}" y="${y + 0.5}" width="${width - 1}" height="30" rx="8" fill="none" stroke="${t.line}"/>`
      + icon(key, round(start), y + 8, 15, red) + text(label, start + 22, y + 20, t.text, { size: 13 });
  };
  const outline = `<rect x="6.5" y="4.5" width="${w - 13}" height="${h - 9}" rx="8" fill="none" stroke="${t.line}"/>`;
  if (second) {
    const music = slim ? button('siYoutubemusic', 'YouTube Music', 626, 22, 136) : button('siYoutubemusic', 'YouTube Music', 18, 131, w - 36);
    return canvas(slim ? w - cut : w, slim ? h : h - cut, 'Play on YouTube Music',
      `<g transform="translate(${slim ? `${-cut} 0` : `0 ${-cut}`})">${outline}${music}</g>`);
  }
  const { css, behind, details } = (slim ? songWide : songNarrow)(t, { w, h, cover, red, button });
  const top = slim ? (h - cover) / 2 : 16;
  return canvas(slim ? cut : w, slim ? h : cut, `${SONG.name} by ${SONG.artist}. Play on YouTube`,
    `${outline}${behind}<clipPath id="cover"><rect x="18" y="${top}" width="${cover}" height="${cover}" rx="6"/></clipPath><g clip-path="url(#cover)">${logo(SONG.cover, 18, top, cover)}</g>${details}`, css);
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
