// The pictures of the Markdown pages. GitHub shows an SVG without web fonts, so text is drawn from the letters of Mona Sans.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './store.mjs';

const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const LETTERS = JSON.parse(read('scripts/lib/letters.json'));
const MARK = read('docs/brand/mark.svg').replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');

/** GitHub's own colours (src/styles/themes.css), by day and by night. */
export const THEMES = {
  light: { back: '#f6f8fa', lift: '#ffffff', text: '#1f2328', soft: '#59636e', line: '#d1d9e0', green: '#1f883d', bar: '#4ac26b', clay: '#bc4c00' },
  dark: { back: '#151b23', lift: '#0d1117', text: '#f0f6fc', soft: '#9198a1', line: '#3d444d', green: '#3fb950', bar: '#2ea043', clay: '#db6d28' },
};

function layOut(string, weight) {
  const { glyphs, pairs } = LETTERS[weight];
  const letters = [...string].map((letter) => (glyphs[letter] ? letter : '?'));
  let x = 0;
  const placed = letters.map((letter, i) => {
    x += i ? (pairs[letters[i - 1] + letter] ?? 0) : 0;
    const at = x;
    x += glyphs[letter][0];
    return [at, letter];
  });
  return { width: x, placed };
}
export const widthOf = (string, size, weight = 500) => (layOut(string, weight).width * size) / 1000;

export function text(x, y, string, { size, fill, weight = 500, align = 0 }) {
  const { width, placed } = layOut(string, weight);
  const k = size / 1000;
  const letters = placed.map(([at, letter]) => (LETTERS[weight].glyphs[letter][1] ? `<use href="#${nameOf(letter, weight)}"${at ? ` x="${at}"` : ''}/>` : '')).join('');
  return `<g fill="${fill}" transform="translate(${+(x - align * width * k).toFixed(1)} ${y}) scale(${k})">${letters}</g>`;
}

const nameOf = (letter, weight) => `${weight === 800 ? 'b' : 'r'}${letter.codePointAt(0)}`;
/** Every letter that a drawing uses, once. */
const lettersIn = (body) => [...new Set([...body.matchAll(/href="#([br]\d+)"/g)].map(([, name]) => name))]
  .map((name) => `<path id="${name}" d="${LETTERS[name[0] === 'b' ? 800 : 500].glyphs[String.fromCodePoint(name.slice(1))][1]}"/>`).join('');

const svg = (width, height, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img"><title>${title}</title><defs>${lettersIn(body)}</defs>${body}</svg>\n`;

const mark = (x, y, tall) => `<svg x="${x}" y="${y}" width="${(tall * 228) / 216}" height="${tall}" viewBox="14 20 228 216">${MARK}</svg>`;
const round = (flag, x, y, size, c) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 512 512">${flag.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')}</svg><circle cx="${x + size / 2}" cy="${y + size / 2}" r="${size / 2}" fill="none" stroke="${c.line}" stroke-width="${size > 60 ? 2 : 1}"/>`;

/** The card behind a head, with the year along its foot. */
function card(width, height, weeks, tallest, c) {
  const most = Math.max(...weeks, 1), step = (width - 2) / weeks.length;
  const skyline = weeks.map((n, i) => { const tall = Math.max(3, (n / most) * tallest); return `<rect x="${(1 + i * step + step * 0.08).toFixed(1)}" y="${(height - 1 - tall).toFixed(1)}" width="${(step * 0.84).toFixed(1)}" height="${tall.toFixed(1)}" rx="2"/>`; }).join('');
  const box = `x="1" y="1" width="${width - 2}" height="${height - 2}" rx="17"`;
  return `<defs><clipPath id="card"><rect ${box}/></clipPath></defs><rect ${box} fill="${c.back}"/><g clip-path="url(#card)" fill="${c.bar}">${skyline}</g><rect ${box} fill="none" stroke="${c.line}" stroke-width="2"/>`;
}

/**
 * The head of a page: a flag or the logo, a name, a line under it, a few facts, and the year as a skyline.
 * @param {{ flag?: string, title: string, line: string, facts: [string, string, boolean?][], weeks: number[] }} page
 */
export function cover({ flag, title, line, facts, weeks }, theme) {
  const c = THEMES[theme];
  const [width, height, edge] = [1000, 372, 40];
  const icon = 92, start = edge + icon + 26;
  const size = Math.min(68, (68 * (width - start - edge - (flag ? 70 : 0))) / widthOf(title, 68, 800));
  const wide = facts.map(([value, label]) => Math.max(widthOf(value, 40, 800), widthOf(label, 22)));
  const gap = Math.min(56, (width - 2 * edge - wide.reduce((a, b) => a + b, 0)) / (facts.length - 1));
  let x = edge;
  const row = facts.map(([value, label, claude], i) => {
    const drawn = text(x, 214, value, { size: 40, weight: 800, fill: claude ? c.clay : c.text }) + text(x, 246, label, { size: 22, fill: c.soft });
    x += wide[i] + gap;
    return drawn;
  }).join('');
  return svg(width, height, `${title}. ${line}`, `${card(width, height, weeks, 84, c)}
${flag ? `${round(flag, edge, edge, icon, c)}${mark(width - edge - 48, edge, 46)}` : mark(edge, edge + 2, 86)}
${text(start, flag || size > 60 ? 92 : 88, title, { size, weight: 800, fill: c.text })}${text(start + 2, 128, line, { size: 24, fill: c.soft })}
${row}`);
}

/** The same head for a phone: narrower, with larger letters and the facts two by two. */
export function smallCover({ flag, title, line, facts, weeks }, theme) {
  const c = THEMES[theme];
  const [width, edge, icon] = [500, 28, 68];
  const height = facts.length > 2 ? 386 : 306, start = edge + icon + 18;
  const size = Math.min(46, (46 * (width - start - edge)) / widthOf(title, 46, 800));
  const [top, date] = line.split(/, (?=[^,]+$)/);
  const cells = facts.map(([value, label, claude], i) => {
    const x = i % 2 ? 262 : edge, y = 168 + Math.floor(i / 2) * 80, room = 210;
    const fit = (string, most, weight) => Math.min(most, (most * room) / widthOf(string, most, weight));
    return text(x, y, value, { size: fit(value, 34, 800), weight: 800, fill: claude ? c.clay : c.text }) + text(x, y + 25, label, { size: fit(label, 18, 500), fill: c.soft });
  }).join('');
  return svg(width, height, `${title}. ${line}`, `${card(width, height, weeks, 66, c)}${flag ? round(flag, edge, edge, icon, c) : mark(edge, edge, icon - 2)}
${text(start, edge + 34, title, { size, weight: 800, fill: c.text })}${text(start + 1, edge + 62, date ? `${top.replace('The top', 'Top').replace(' GitHub developers', '')}, ${date}` : line, { size: 18, fill: c.soft })}
${cells}`);
}

/** A country in the list of all countries: its flag, its name and its number one. */
export function chip({ flag, name, first }, theme) {
  const c = THEMES[theme], [width, height, icon] = [160, 50, 26];
  const start = 10 + icon + 9, room = width - start - 8;
  const fit = (string, most, weight) => Math.min(most, (most * room) / widthOf(string, most, weight));
  const words = name.split(' ');
  // A long name takes both lines.
  if (widthOf(name, 11.5, 800) > room) {
    const half = words.findIndex((_, i) => widthOf(words.slice(0, i + 1).join(' '), 13, 800) > room) || 1;
    const lines = [words.slice(0, half).join(' '), words.slice(half).join(' ')];
    return svg(width, height, name, `${plate(width, height, c)}${round(flag, 10, 12, icon, c)}${lines.map((l, i) => text(start, 22 + i * 16, l, { size: fit(l, 13, 800), weight: 800, fill: c.text })).join('')}`);
  }
  return svg(width, height, name, `${plate(width, height, c)}${round(flag, 10, 12, icon, c)}${text(start, 22, name, { size: fit(name, 14, 800), weight: 800, fill: c.text })}${text(start, 38, cut(first, room), { size: fit(cut(first, room), 11.5, 500), fill: c.soft })}`);
}
/** As much of a username as fits in letters that can still be read. */
const cut = (string, room) => { let end = string.length; while (widthOf(string.slice(0, end), 9.5) > room) end -= 1; return end < string.length ? `${string.slice(0, end - 2)}...` : string; };
const plate = (width, height, c) => `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="8" fill="${c.back}" stroke="${c.line}"/>`;

/** A tab as GitHub draws them: the current one is filled. */
export function tab(label, on, theme) {
  const c = THEMES[theme];
  const width = Math.round(widthOf(label, 14, on ? 800 : 500) + 22);
  return svg(width, 34, label, `<rect x="0.5" y="0.5" width="${width - 1}" height="33" rx="8" fill="${on ? c.green : c.back}" stroke="${on ? c.green : c.line}"/>${text(11, 22, label, { size: 14, weight: on ? 800 : 500, fill: on ? (theme === 'dark' ? '#0d1117' : '#ffffff') : c.text })}`);
}

/** First, second and third place in the colours of the logo's three steps. */
const PLACES = [['#ffd23f', '#ff9414'], ['#35dccb', '#0b87a8'], ['#ff7a66', '#d92b5e']];
export const place = (n) => svg(40, 38, `Number ${n}`, `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${PLACES[n - 1][0]}"/><stop offset="1" stop-color="${PLACES[n - 1][1]}"/></linearGradient></defs><rect y="12" width="40" height="26" rx="8" fill="url(#g)"/>${text(20, 30.8, String(n), { size: 17, weight: 800, fill: '#081530', align: 0.5 })}`);

export const dot = (colour) => svg(12, 12, 'Colour of the language', `<circle cx="6" cy="6" r="5" fill="${colour}"/>`);
