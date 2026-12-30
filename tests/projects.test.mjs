import assert from 'node:assert/strict';
import test from 'node:test';
import { PROJECT_LISTS, SEARCHES, SORTS, TOP, active, inList, owned, popular, sortsOf, wanted, workers } from '../scripts/lib/projects.mjs';

const week = (date, c) => ({ w: Date.parse(date) / 1000, c });

test('only ranked people count, with their commits since the given day, most first', () => {
  const ranked = new Map([['ada', 'Ada'], ['linus', 'linus'], ['old', 'old']]);
  const crew = workers([
    { author: { login: 'linus' }, weeks: [week('2026-01-04', 2), week('2024-01-07', 900)] },
    { author: { login: 'ada' }, weeks: [week('2026-01-04', 5), week('2026-02-01', 1)] },
    { author: { login: 'old' }, weeks: [week('2024-01-07', 40)] },
    { author: { login: 'renovate[bot]' }, weeks: [week('2026-01-04', 70)] },
    { author: null, weeks: [week('2026-01-04', 3)] },
  ], Date.parse('2025-12-29'), ranked);
  assert.deepEqual(crew, [['Ada', 6], ['linus', 2]]);
});

test('a project needs several regulars, or many stars and one who does a real part of the work', () => {
  const by = (name, stars, ...commits) => ({ name, stars, commits: 100, hands: commits.length, people: commits.map((n, i) => [`dev${i}`, n]) });
  const all = [by('a/two', 60, 9, 3), by('a/small', 60, 90), by('a/loved', 900, 80), by('a/passing', 90000, 4), by('a/typos', 90000, 1, 1, 1), by('a/crowd', 70, 20, 9, 4, 3, 1)];
  const names = (most) => wanted(all, { together: 50, alone: 800, most }).map(({ name }) => name);
  assert.deepEqual(names(10), ['a/crowd', 'a/two', 'a/loved']);
  assert.deepEqual(names(2), ['a/crowd', 'a/loved'], 'when there is no room for all, stars decide between small teams');
});

test('archived, forked, unlicensed, sleeping and list repositories are left out', () => {
  const good = { nameWithOwner: 'vitejs/vite', licenseInfo: { spdxId: 'MIT' }, primaryLanguage: { name: 'TypeScript' }, defaultBranchRef: { target: { history: { totalCount: 900 } } } };
  assert.ok(active(good));
  assert.ok(active({ ...good, defaultBranchRef: undefined }), 'too big to count still counts');
  assert.ok(active({ ...good, nameWithOwner: 'awesomeWM/awful-widgets' }));
  for (const change of [{ isArchived: true }, { isFork: true }, { licenseInfo: null }, { primaryLanguage: null }, { nameWithOwner: 'sindresorhus/awesome' }, { nameWithOwner: 'a/awesome-python' }, { defaultBranchRef: { target: { history: { totalCount: 3 } } } }]) assert.ok(!active({ ...good, ...change }), JSON.stringify(change));
});

test('people bring their own best-known project', () => {
  assert.deepEqual(owned([{ login: 'a', topRepo: { name: 'x', stars: 900 } }, { login: 'b', topRepo: null }, { login: 'c', topRepo: { name: 'y', stars: 5000 } }, { login: 'd', topRepo: { name: 'z', stars: 5 } }], 800), ['c/y', 'a/x']);
});

test('searches only ask for projects that changed lately', () => {
  for (const q of SEARCHES(new Date('2026-12-29'))) assert.match(q, /pushed:>2026-10-30/);
});

test('the rankings by stars, forks and activity hold a thousand each, whoever works on them', () => {
  const all = Array.from({ length: 3000 }, (_, i) => ({ name: `a/${i}`, stars: 5000 - i, forks: i, lately: i % 7 ? 0 : i, hands: 0, people: [], starter: 0, help: 0, pushedAt: '2026-12-01' }));
  const chosen = popular(all);
  const [every, help] = PROJECT_LISTS;
  for (const sort of SORTS.filter(({ top }) => top)) {
    const names = (projects) => inList(projects, every, '2026-12-02', sort).map(({ name }) => name);
    assert.ok(names(all).length <= TOP);
    assert.deepEqual(names(chosen), names(all), `${sort.key}: what is kept gives the same ranking as everything`);
  }
  assert.equal(inList(all, help, '2026-12-02').length, 0);
  assert.ok(!sortsOf(every).some(({ key }) => key === 'issues'));
});
