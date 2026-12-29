import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { countries } from '../scripts/lib/store.mjs';

test('every country has a round flag, on the website and in docs/flags for the Markdown pages, or the monthly refresh would stop on it', () => {
  const missing = countries.filter(({ iso }) => !['node_modules/circle-flags/flags', 'docs/flags'].every((folder) => existsSync(`${folder}/${iso.toLowerCase()}.svg`)));
  assert.deepEqual(missing.map(({ name }) => name), []);
});
