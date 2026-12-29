import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { cover, widthOf } from '../scripts/lib/drawing.mjs';
import { countries } from '../scripts/lib/store.mjs';

const pages = ['README.md', ...readdirSync('rankings', { recursive: true }).filter((path) => path.endsWith('.md')).map((path) => join('rankings', path))];

test('every picture and page that a Markdown page points to exists', () => {
  const broken = new Set();
  for (const page of pages) {
    const text = readFileSync(page, 'utf8');
    for (const [, a, b] of text.matchAll(/(?:src|srcset|href)="([^"]+)"|\]\(([^)]+)\)/g)) {
      const path = (a ?? b).split('#')[0];
      if (path && !/^https?:/.test(path) && !existsSync(join(dirname(page), path))) broken.add(`${page}: ${path}`);
    }
  }
  assert.deepEqual([...broken], []);
});

test('GitHub shows a Markdown file only up to 512 KB', () => {
  assert.deepEqual(pages.filter((page) => readFileSync(page).length > 500_000), []);
});

test('the drawn letters cover every country, and long facts stay inside the header', () => {
  const page = { title: 'x', line: 'x', weeks: [1, 2], facts: [['1,993,343', 'developers on GitHub'], ['12,345', 'followers to get in'], ['Jupyter Notebook', 'most used language'], ['1,000 of 1,000', 'checked use Claude', true]] };
  for (const { name } of countries) assert.ok(!cover({ ...page, title: name }, 'dark').includes('href="#b63"'), name);
  const last = [...cover(page, 'light').matchAll(/translate\(([\d.]+) 246\)/g)].at(-1);
  assert.ok(Number(last[1]) + widthOf('checked use Claude', 22) <= 961);
});
