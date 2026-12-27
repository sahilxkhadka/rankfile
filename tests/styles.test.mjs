import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const DIR = new URL('../src/styles/', import.meta.url);
/** Loaded on every page, and meant to be built on. */
const SHARED = ['index.css', 'base.css', 'themes.css'];
const read = (file) => readFileSync(new URL(file, DIR), 'utf8').replace(/\/\*[^]*?\*\//g, '');
/** The classes a stylesheet starts its selectors with: `.graph` in `.graph footer`. */
const owned = (css) => new Set([...css.matchAll(/([^{};]+)\{/g)].flatMap(([, selectors]) => selectors.split(',')).map((selector) => /^\s*\.([\w-]+)/.exec(selector)?.[1]).filter(Boolean));

// A page's styles stay loaded after a visitor moves on, so a class styled for two pages breaks whichever opens second.
test('no two pages style the same class', () => {
  const shared = new Set(SHARED.flatMap((file) => [...owned(read(file))]));
  const owner = new Map();
  for (const file of readdirSync(DIR).filter((name) => name.endsWith('.css') && !SHARED.includes(name))) {
    for (const name of owned(read(file))) {
      if (shared.has(name)) continue;
      assert.ok(!owner.has(name), `.${name} is styled in both ${owner.get(name)} and ${file}`);
      owner.set(name, file);
    }
  }
});
