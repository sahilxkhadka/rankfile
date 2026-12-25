import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LENSES, cityBoards, claudeCommits, homeOf, livesIn, SCORE_PARTS, claudeShare, momentum, parseCalendar, rankBy, sparkline, streaks, wanderScore } from '../scripts/lib/metrics.mjs';

test('an empty today does not break a streak, an empty yesterday does', () => {
  assert.deepEqual(streaks([1, 1, 0, 1, 1, 1, 0]), { current: 3, longest: 3 });
  assert.deepEqual(streaks([1, 1, 1, 0, 0]), { current: 0, longest: 3 });
  assert.deepEqual(streaks([]), { current: 0, longest: 0 });
});

test('momentum compares 90-day windows and survives a zero start', () => {
  const days = [...Array(90).fill(0), ...Array(90).fill(1)];
  assert.equal(momentum(days), 180);
  assert.equal(momentum(Array(180).fill(2)), 0);
});

test('calendar: weekday totals start on Sunday', () => {
  const parsed = parseCalendar({ weeks: [{ contributionDays: [{ date: '2026-12-20', contributionCount: 4 }, { date: '2026-12-21', contributionCount: 0 }] }] });
  assert.deepEqual(parsed.weekdays, [4, 0, 0, 0, 0, 0, 0]);
  assert.equal(parsed.activeDays, 1);
  assert.deepEqual(parsed.weeks, [4]);
});

test('the score tops out at 1000 and volume alone cannot win', () => {
  assert.equal(SCORE_PARTS.reduce((s, p) => s + p.weight, 0), 1000);
  const blank = { activeDays: 0, contributions: 0, prs: 0, reviews: 0, issues: 0, followers: 0, stars: 0 };
  assert.equal(wanderScore(blank), 0);
  assert.equal(wanderScore({ ...blank, contributions: 1e9 }), 250);
  assert.equal(wanderScore({ activeDays: 366, contributions: 1e6, prs: 1e5, reviews: 1e5, issues: 0, followers: 1e6, stars: 1e6 }), 1000);
});

test('claude numbers survive commits copied into other repositories', () => {
  assert.equal(claudeShare({ commits: 5 }), null);
  assert.equal(claudeShare({ commits: 5, claude: { commits: 0, total: 0 } }), 0);
  assert.equal(claudeShare({ commits: 3, claude: { commits: 1, total: 3 } }), 33.3);
  const copied = { commits: 100, claude: { commits: 2000, total: 90000 } };
  assert.equal(claudeCommits(copied), 100);
  assert.equal(claudeShare(copied), null);
});

test('ranking drops people without a value and breaks ties by score', () => {
  const lens = LENSES.find((l) => l.key === 'claude');
  const ranked = rankBy([{ login: 'a', score: 1, commits: 5, claude: { commits: 2, total: 5 } }, { login: 'b', score: 9, commits: 5, claude: { commits: 2, total: 5 } }, { login: 'c', score: 99 }], lens);
  assert.deepEqual(ranked.map((u) => u.login), ['b', 'a']);
});

test('cities match whole words, whatever the accents', () => {
  assert.ok(livesIn('Zürich, CH', 'Zurich'));
  assert.ok(livesIn('kathmandu,Nepal', 'Kathmandu'));
  assert.ok(!livesIn('Romeoville', 'Rome'));
  const users = [{ location: 'Pokhara' }, { location: 'Kathmandu' }, { location: 'Kathmandu, NP' }];
  assert.deepEqual(cityBoards(users, ['Pokhara', 'Kathmandu'], 2), [{ name: 'Kathmandu', count: 2 }]);
});

test('a home needs exactly one matching country', () => {
  const list = [{ slug: 'nepal', terms: ['nepal', 'kathmandu'] }, { slug: 'india', terms: ['india', 'delhi'] }];
  assert.equal(homeOf('Kathmandu', list), 'nepal');
  assert.equal(homeOf('Delhi and Kathmandu', list), null);
  assert.equal(homeOf('', list), null);
});

test('sparkline always has twelve bars', () => {
  assert.equal([...sparkline(Array(53).fill(0))].length, 12);
  assert.equal([...sparkline([...Array(52).fill(0), 9])].at(-1), '█');
});
