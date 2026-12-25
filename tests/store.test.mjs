import assert from 'node:assert/strict';
import { test } from 'node:test';
import { problemWith } from '../scripts/lib/store.mjs';

const person = (login, contributions = 5) => ({ login, contributions, score: 10, weeks: [1] });
const people = (n, contributions) => ({ users: Array.from({ length: n }, (_, i) => person(`u${i}`, contributions)) });

test('good results replace old ones', () => {
  assert.equal(problemWith(people(100), null), null);
  assert.equal(problemWith(people(90), people(100)), null);
});

test('bad results never replace good ones', () => {
  assert.match(problemWith({ users: [] }, null), /no one/);
  assert.match(problemWith(people(40), people(100)), /down from 100/);
  assert.match(problemWith(people(100, 0), people(100)), /calendar/);
  assert.match(problemWith({ users: [person('a'), person('a')] }, null), /twice/);
  assert.match(problemWith({ users: [{ login: 'a', score: NaN, weeks: [] }] }, null), /incomplete/);
});
