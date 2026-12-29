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

/**
 * The head of a page: a flag or the logo, a name, a line under it, a few facts, and the year as a skyline.
 * @param {{ flag?: string, title: string, line: string, facts: [string, string, boolean?][], weeks: number[] }} page
 */
export function cover({ flag, title, line, facts, weeks }, theme) {
  const c = THEMES[theme];
  const [width, height, edge] = [1000, 372, 40];
  const icon = 92, start = edge + icon + 26;
  const size = Math.min(68, (68 * (width - start - edge - (flag ? 70 : 0))) / widthOf(title, 68, 800));
  const most = Math.max(...weeks, 1);
  const step = (width - 2) / weeks.length;
  const skyline = weeks.map((n, i) => { const tall = Math.max(3, (n / most) * 84); return `<rect x="${(1 + i * step + 1.5).toFixed(1)}" y="${(height - 1 - tall).toFixed(1)}" width="${(step - 3).toFixed(1)}" height="${tall.toFixed(1)}" rx="2"/>`; }).join('');
  const mark = (x, y, tall) => `<svg x="${x}" y="${y}" width="${(tall * 228) / 216}" height="${tall}" viewBox="14 20 228 216">${MARK}</svg>`;
  const wide = facts.map(([value, label]) => Math.max(widthOf(value, 40, 800), widthOf(label, 22)));
  const gap = Math.min(56, (width - 2 * edge - wide.reduce((a, b) => a + b, 0)) / (facts.length - 1));
  let x = edge;
  const row = facts.map(([value, label, claude], i) => {
    const drawn = text(x, 214, value, { size: 40, weight: 800, fill: claude ? c.clay : c.text }) + text(x, 246, label, { size: 22, fill: c.soft });
    x += wide[i] + gap;
    return drawn;
  }).join('');
  return svg(width, height, `${title}. ${line}`, `<defs><clipPath id="card"><rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="17"/></clipPath></defs>
<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="17" fill="${c.back}"/><g clip-path="url(#card)" fill="${c.bar}">${skyline}</g><rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="17" fill="none" stroke="${c.line}" stroke-width="2"/>
${flag ? `<svg x="${edge}" y="${edge}" width="${icon}" height="${icon}" viewBox="0 0 512 512">${flag.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')}</svg><circle cx="${edge + icon / 2}" cy="${edge + icon / 2}" r="${icon / 2}" fill="none" stroke="${c.line}" stroke-width="2"/>${mark(width - edge - 48, edge, 46)}` : mark(edge, edge + 2, 86)}
${text(start, flag || size > 60 ? 92 : 88, title, { size, weight: 800, fill: c.text })}${text(start + 2, 128, line, { size: 24, fill: c.soft })}
${row}`);
}

/** A tab as GitHub draws them: the current one is filled. */
export function tab(label, on, theme) {
  const c = THEMES[theme];
  const width = Math.round(widthOf(label, 14, on ? 800 : 500) + 22);
  return svg(width, 34, label, `<rect x="0.5" y="0.5" width="${width - 1}" height="33" rx="8" fill="${on ? c.green : c.back}" stroke="${on ? c.green : c.line}"/>${text(11, 22, label, { size: 14, weight: on ? 800 : 500, fill: on ? (theme === 'dark' ? '#0d1117' : '#ffffff') : c.text })}`);
}

/** First, second and third place in the colours of the logo's three steps. The empty sides stretch the podium to the full width of a page. */
const PLACES = [['#ffd23f', '#ff9414'], ['#35dccb', '#0b87a8'], ['#ff7a66', '#d92b5e']];
export const place = (n) => svg(320, 38, `Number ${n}`, `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${PLACES[n - 1][0]}"/><stop offset="1" stop-color="${PLACES[n - 1][1]}"/></linearGradient></defs><rect x="140" y="12" width="40" height="26" rx="8" fill="url(#g)"/>${text(160, 30.8, String(n), { size: 17, weight: 800, fill: '#081530', align: 0.5 })}`);

export const dot = (colour) => svg(12, 12, 'Colour of the language', `<circle cx="6" cy="6" r="5" fill="${colour}"/>`);
