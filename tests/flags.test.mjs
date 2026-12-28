import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { countries } from '../scripts/lib/store.mjs';

test('every country has a round flag, or the monthly build would stop on it', () => {
  const missing = countries.filter(({ iso }) => !existsSync(`node_modules/circle-flags/flags/${iso.toLowerCase()}.svg`));
  assert.deepEqual(missing.map(({ name }) => name), []);
});
