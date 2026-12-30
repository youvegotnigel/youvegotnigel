import { HERO, LANGUAGE_COLOURS, TOOLS } from './config.mjs';
import { box, card, icon, measure, round, shade, text, title } from './draw.mjs';

const number = (n) => n.toLocaleString('en-US');
const compact = (n) => (n >= 1000 ? `${round(Math.floor(n / 100) / 10)}k` : String(n));

export const hero = (t, { w, h, nameSize, lineSize, nameY, lineY }) => {
  const total = 13;
  const slot = 100 / HERO.lines.length;
  const css = [];
  const lines = HERO.lines.map((line, i) => {
    const last = i === HERO.lines.length - 1;
    const width = measure(line, { size: lineSize }).width + 4;
    const left = (w - width) / 2;
    const from = round(i * slot);
    const typed = round(from + slot * 0.42);
    const gone = round(from + slot * 0.97);
    const steps = `animation-timing-function:steps(${line.length})`;
    const before = i === 0 ? '' : `0%,${round(from - 0.01)}%{opacity:0}`;
    css.push(
      `.l${i}{opacity:${last ? 1 : 0};animation:o${i} ${total}s linear both}.c${i}{transform:translateX(${round(width)}px);animation:t${i} ${total}s linear both}`,
      `@keyframes o${i}{${before}${from}%{opacity:1}${last ? '100%{opacity:1}' : `${gone}%{opacity:1}${round(gone + 0.01)}%,100%{opacity:0}`}}`,
      `@keyframes t${i}{0%,${from}%{transform:translateX(0);${steps}}${typed}%,100%{transform:translateX(${round(width)}px)}}`,
    );
    return `<g class="l${i}">${text(line, left, lineY, t.soft, { size: lineSize })}<g class="c${i}">`
      + `${box(left - 1, lineY - lineSize, width + 6, lineSize * 1.4, 0, t.card)}${box(left + 1, lineY - lineSize * 0.86, 2.5, lineSize * 1.08, 1, t.accent)}</g></g>`;
  }).join('');
  css.push('@media (prefers-reduced-motion:reduce){g{animation:none!important}}');
  return card(w, h, `${HERO.name}. ${HERO.lines.join('. ')}.`, t, title(HERO.name, w / 2, nameY, t.text, nameSize, 'middle')
    + `<clipPath id="card"><rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="26"/></clipPath><g clip-path="url(#card)">${lines}</g>`, css.join(''));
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
    const height = count === 0 ? 0 : 5 + tall * Math.sqrt(count / max);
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
  return card(w, h, `${number(sum)} contributions in the last ${period}`, t, blocks
    + title(number(sum), 34, 74, t.text, 52) + text(`contributions in the last ${period}`, 35, 102, t.soft, { size: 16.5 })
    + text(`${active} active days`, w - 34, h - 56, t.text, { size: 16.5, anchor: 'end' })
    + text(`Best day: ${best.count} on ${bestDate}`, w - 34, h - 33, t.soft, { size: 16.5, anchor: 'end' }));
};

export const stats = (t, d) => {
  const items = [[compact(d.commits), 'Commits'], [number(d.pullRequests), 'Pull requests'], [number(d.repos), 'Public repos'], [number(d.contributedTo), 'Repos contributed to']];
  return card(390, 250, items.map((i) => i.join(' ')).reverse().join(', '), t, items.map(([value, label], i) => {
    const x = 20 + (i % 2) * 178;
    const y = 20 + Math.floor(i / 2) * 108;
    return box(x, y, 172, 102, 16, t.raised) + title(value, x + 16, y + 52, t.text, 38) + text(label, x + 17, y + 80, t.soft, { size: 15.5 });
  }).join(''));
};

export const streak = (t, d) => {
  const shown = Math.min(d.longestStreak, 72);
  const dots = Array.from({ length: shown }, (_, i) =>
    `<circle cx="${41 + (i % 18) * 18.1}" cy="${160 + Math.floor(i / 18) * 18.1}" r="6" fill="${t.accent}"/>`).join('');
  return card(390, 250, `Longest streak ${d.longestStreak} days, ${number(d.total)} contributions since ${d.since}`, t,
    title(`${d.longestStreak} days`, 34, 70, t.text, 42) + text('Longest contribution streak', 35, 97, t.soft, { size: 15.5 })
    + text(`${number(d.total)} contributions since ${d.since}`, 35, 124, t.soft, { size: 15.5 }) + dots);
};

export const languages = (t, d) => {
  const total = d.languages.reduce((sum, [, n]) => sum + n, 0);
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let start = 0;
  const arcs = d.languages.map(([name, n]) => {
    const length = (n / total) * circumference;
    const arc = `<circle cx="112" cy="125" r="${radius}" fill="none" stroke="${LANGUAGE_COLOURS[name] ?? LANGUAGE_COLOURS.Other}" stroke-width="24" stroke-dasharray="${round(length - 3)} ${round(circumference - length + 3)}" stroke-dashoffset="${round(-start)}" transform="rotate(-90 112 125)"/>`;
    start += length;
    return arc;
  }).join('');
  const gap = 28;
  const top = 125 - ((d.languages.length - 1) * gap) / 2 + 5.5;
  const legend = d.languages.map(([name, n], i) => {
    const y = top + i * gap;
    return `<circle cx="222" cy="${y - 5.5}" r="6" fill="${LANGUAGE_COLOURS[name] ?? LANGUAGE_COLOURS.Other}"/>`
      + text(name, 237, y, t.text, { size: 15.5 }) + text(n, 356, y, t.soft, { size: 15.5, anchor: 'end' });
  }).join('');
  return card(390, 250, `Repos by language: ${d.languages.map((l) => l.join(' ')).join(', ')}`, t,
    arcs + title(total, 112, 130, t.text, 32, 'middle') + text('repos', 112, 149, t.soft, { size: 14, anchor: 'middle' }) + legend);
};

export const rhythm = (t, { days }) => {
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const totals = names.map((_, i) => days.filter((d) => new Date(`${d.date}T00:00:00Z`).getUTCDay() === i).reduce((s, d) => s + d.count, 0));
  const max = Math.max(...totals, 1);
  const best = totals.indexOf(max);
  const order = [1, 2, 3, 4, 5, 6, 0];
  const bars = order.map((day, i) => {
    const height = Math.max(6, (totals[day] / max) * 98);
    const x = 36 + i * 46.5;
    return box(x, 200 - height, 38, height, 8, day === best ? t.accent : t.idle)
      + text(names[day].slice(0, 3), x + 19, 221, day === best ? t.text : t.soft, { size: 14, anchor: 'middle' });
  }).join('');
  return card(390, 250, `Busiest day of the week: ${names[best]}`, t,
    title(`${names[best]}s`, 34, 58, t.text, 32) + text('Busiest day this year', 35, 83, t.soft, { size: 15.5 }) + bars);
};

export const dock = (t, { w, cols, size, rowHeight }) => {
  const rows = Math.ceil(TOOLS.length / cols);
  const cell = (w - 40) / cols;
  const h = 34 + rows * rowHeight;
  return card(w, h, `Tools: ${TOOLS.map((tool) => tool[1]).join(', ')}`, t, TOOLS.map(([key, label, background, glyph = '#ffffff'], i) => {
    const x = 20 + (i % cols) * cell + (cell - size) / 2;
    const y = 28 + Math.floor(i / cols) * rowHeight;
    const inner = size * 0.56;
    return box(x, y, size, size, size * 0.24, background) + icon(key, round(x + (size - inner) / 2), round(y + (size - inner) / 2), inner, glyph)
      + text(label, x + size / 2, y + size + 22, t.text, { size: 14, anchor: 'middle' });
  }).join(''));
};

export const repo = (t, { name, lines, lang }) => card(390, 160, `${name}: ${lines.join(' ')}`, t,
  title(name, 30, 46, t.text, name.length > 26 ? 20 : 22) + lines.map((l, i) => text(l, 30, 74 + i * 22, t.soft, { size: 15.5 })).join('')
  + `<circle cx="36" cy="127" r="6" fill="${LANGUAGE_COLOURS[lang]}"/>` + text(lang, 50, 132, t.text, { size: 14.5 }));

export const link = (t, [key, label]) => {
  const width = measure(label, { size: 16.5 }).width;
  const globe = `<g transform="translate(26 18)" fill="none" stroke="${t.text}" stroke-width="1.8"><circle cx="10" cy="10" r="8.6"/><ellipse cx="10" cy="10" rx="3.8" ry="8.6"/><path d="M1.4 10h17.2"/></g>`;
  const full = Math.ceil(width + 30 + 52);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${full}" height="56" viewBox="0 0 ${full} 56" role="img"><title>${label}</title>${box(6, 6, full - 12, 44, 22, t.card)}`
    + `${key ? icon(key, 26, 18, 20, t.text) : globe}${text(label, 55, 34, t.text, { size: 16.5 })}</svg>\n`;
};
