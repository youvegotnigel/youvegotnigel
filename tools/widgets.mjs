import { HERO, LANGUAGE_COLOURS, LAYERS, REPOS, SONG, TOOLS } from './config.mjs';
import { box, canvas, icon, logo, measure, round, shade, text, title } from './draw.mjs';

const number = (n) => n.toLocaleString('en-US');
const compact = (n) => (n >= 1000 ? `${round(Math.floor(n / 100) / 10)}k` : String(n));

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

/** Contribution skyline: one block per day, newest weeks top right. */
export const skyline = (t, { days }, { w, h, weeks, period, ax, ay, bx, by, x0, y0, tall }) => {
  const first = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const cells = days.map((day, i) => ({ ...day, week: Math.floor((i + first) / 7), row: (i + first) % 7 }));
  const lastWeek = cells.at(-1).week;
  const shown = cells.filter((c) => c.week > lastWeek - weeks).map((c) => ({ ...c, week: c.week - (lastWeek - weeks + 1) }));
  const max = Math.max(...shown.map((c) => c.count), 1);
  const sum = shown.reduce((total, c) => total + c.count, 0);
  const active = shown.filter((c) => c.count > 0).length;
  const best = shown.reduce((a, b) => (b.count > a.count ? b : a));
  const gap = 0.86;
  const blocks = [...shown].sort((a, b) => b.week - a.week || a.row - b.row).map(({ week, row, count }) => {
    const height = count === 0 ? 0 : 3 + tall * Math.sqrt(count / max);
    const colour = count === 0 ? t.idle : t.greens[Math.min(3, Math.floor(Math.sqrt(count / max) * 4))];
    const x = x0 + week * ax + row * bx;
    const y = y0 - week * ay + row * by;
    const [wx, wy, dx, dy] = [ax * gap, -ay * gap, bx * gap, by * gap];
    const p = (...pts) => pts.map(([a, b]) => `${round(a)},${round(b)}`).join(' ');
    const top = y - height;
    const roof = `<polygon fill="${colour}" points="${p([x, top], [x + wx, top + wy], [x + wx + dx, top + wy + dy], [x + dx, top + dy])}"/>`;
    if (height === 0) return roof;
    return `<polygon fill="${shade(colour, 0.78)}" points="${p([x, top], [x + dx, top + dy], [x + dx, y + dy], [x, y])}"/>`
      + `<polygon fill="${shade(colour, 0.6)}" points="${p([x + dx, top + dy], [x + dx + wx, top + dy + wy], [x + dx + wx, y + dy + wy], [x + dx, y + dy])}"/>${roof}`;
  }).join('');
  const bestDate = new Date(`${best.date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  return canvas(w, h, `${number(sum)} contributions in the last ${period}`, blocks
    + title(number(sum), 6, 28, t.text, 26) + text(`contributions in the last ${period}`, 6, 48, t.soft, { size: 13 })
    + text(`${active} active days`, w - 6, h - 26, t.text, { size: 13, anchor: 'end' })
    + text(`Best day: ${best.count} on ${bestDate}`, w - 6, h - 8, t.soft, { size: 13, anchor: 'end' }));
};

/** One strip: four totals, then repos by language as a thin bar. */
export const stats = (t, d, { w, legendCols }) => {
  const totals = [[compact(d.commits), 'Commits'], [number(d.pullRequests), 'Pull requests'], [number(d.repos), 'Public repos'], [`${d.longestStreak} days`, 'Longest streak']];
  const inner = w - 12;
  const numbers = totals.map(([value, label], i) => {
    const x = 6 + (i + 0.5) * (inner / 4);
    return title(value, x, 26, t.text, 22, 'middle') + text(label, x, 45, t.soft, { size: 12.5, anchor: 'middle' });
  }).join('');
  const sum = d.languages.reduce((all, [, n]) => all + n, 0);
  const colour = (name) => LANGUAGE_COLOURS[name] ?? LANGUAGE_COLOURS.Other;
  let x = 6;
  const bar = d.languages.map(([name, n]) => {
    const width = (n / sum) * inner;
    const part = box(x, 68, width - 2, 6, 3, colour(name));
    x += width;
    return part;
  }).join('');
  const cell = inner / legendCols;
  const legend = d.languages.map(([name, n], i) => {
    const y = 96 + Math.floor(i / legendCols) * 20;
    const label = `${name} ${n}`;
    const left = 6 + (i % legendCols) * cell + (cell - measure(label, { size: 12.5 }).width - 13) / 2;
    return `<circle cx="${round(left + 4)}" cy="${y - 4.5}" r="4" fill="${colour(name)}"/>` + text(label, left + 13, y, t.soft, { size: 12.5 });
  }).join('');
  const rows = Math.ceil(d.languages.length / legendCols);
  const label = [...totals.map((i) => i.join(' ')), ...d.languages.map((l) => `${l.join(' ')} repos`)].join(', ');
  return canvas(w, 84 + rows * 20, label, numbers + bar + legend);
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

/** Which test layers each framework covers, as a dot grid. */
export const coverage = (t, { w }) => {
  const [nameWidth, top, rowHeight] = [220, 30, 32];
  const cell = (w - 12 - nameWidth) / LAYERS.length;
  const cx = (i) => 6 + nameWidth + (i + 0.5) * cell;
  const heads = LAYERS.map((layer, i) => text(layer, cx(i), 16, t.soft, { size: 12.5, anchor: 'middle' })).join('');
  const rows = covering.map(({ name, covers }, r) => {
    const y = top + r * rowHeight;
    return box(6, y, w - 12, 1, 0, t.line) + text(name, 6, y + 21, t.text, { size: 13 })
      + LAYERS.map((layer, i) => (covers.includes(layer) ? `<circle cx="${round(cx(i))}" cy="${y + 16.5}" r="5" fill="${t.accent}"/>` : '')).join('');
  }).join('');
  return canvas(w, top + covering.length * rowHeight + 4, coverageLabel, heads + rows);
};

/** The same facts as a list, since six columns do not fit a phone. */
export const coverageList = (t, { w }) => canvas(w, covering.length * 48, coverageLabel, covering.map(({ name, covers }, i) =>
  (i ? box(6, i * 48, w - 12, 1, 0, t.line) : '') + text(name, 6, i * 48 + 20, t.text, { size: 13.5 })
  + text(covers.join(' · '), 6, i * 48 + 38, t.soft, { size: 12.5 })).join(''));

const coverageLabel = covering.map(({ name, covers }) => `${name}: ${covers.join(', ')}`).join('. ');

/** The song: a slim bar on desktop, a compact card on phones. The bars move gently. */
export const song = (t, { w, h, cover, slim }) => {
  const green = t.mode ? '#1ED760' : '#1AA34A';
  const css = '.b{animation:e 1.2s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:bottom}@keyframes e{from{transform:scaleY(.3)}to{transform:scaleY(1)}}@media (prefers-reduced-motion:reduce){.b{animation:none}}';
  const bars = (heights, x, base) => heights.map((height, i) =>
    `<g class="b" style="animation-delay:-${round((i * 0.37) % 1.2)}s">${box(x + i * 5, base - height, 3, height, 1.5, green)}</g>`).join('');
  const top = (h - cover) / 2;
  const left = 18 + cover + 14;
  const call = 'Play on Spotify';
  const details = slim
    ? text(SONG.name, left, 35, t.text, { size: 14 }) + text(SONG.artist, left, 55, t.soft, { size: 13 })
      + text(call, w - 46, 42.5, t.soft, { size: 12.5, anchor: 'end' }) + icon('siSpotify', w - 36, 30, 16, green)
      + bars([9, 16, 12, 18, 7, 14, 10], w - 46 - measure(call, { size: 12.5 }).width - 53, 47)
    : text(SONG.label, left, 30, green, { size: 12 }) + text(SONG.name, left, 53, t.text, { size: 14 }) + text(SONG.artist, left, 73, t.soft, { size: 13 })
      + bars([7, 13, 9, 14], w - 58, 31) + icon('siSpotify', w - 34, 17, 14, green);
  return canvas(w, h, `${SONG.name} by ${SONG.artist}. ${call}`,
    `<rect x="6.5" y="4.5" width="${w - 13}" height="${h - 9}" rx="8" fill="none" stroke="${t.line}"/>`
    + `<clipPath id="cover"><rect x="18" y="${top}" width="${cover}" height="${cover}" rx="6"/></clipPath><g clip-path="url(#cover)">${logo(SONG.cover, 18, top, cover)}</g>${details}`, css);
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
