import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LENSES, totalContributions, cityBoards, claudeCommits, livesIn, SCORE_PARTS, claudeShare, momentum, parseCalendar, rankBy, sparkline, streaks, overallScore, toRow } from '../scripts/lib/metrics.mjs';

test('an empty today does not break a streak, an empty yesterday does', () => {
  assert.deepEqual(streaks([1, 1, 0, 1, 1, 1, 0]), { current: 3, longest: 3 });
  assert.deepEqual(streaks([1, 1, 1, 0, 0]), { current: 0, longest: 3 });
  assert.deepEqual(streaks([]), { current: 0, longest: 0 });
});

test('momentum compares full quarters, survives a zero start and ignores bulk commits', () => {
  const year = (before, recent, today = 0) => [...Array(26).fill(0), ...Array(13).fill(before), ...Array(13).fill(recent), today];
  assert.equal(momentum(year(0, 10)), 260);
  assert.equal(momentum(year(20, 20)), 0);
  assert.equal(momentum(year(20, 20, 5000)), 0);
  assert.equal(momentum(year(20, 90000)), momentum(year(20, 100)));
});

test('calendar: weekday totals start on Sunday', () => {
  const parsed = parseCalendar({ weeks: [{ contributionDays: [{ date: '2026-12-20', contributionCount: 4 }, { date: '2026-12-21', contributionCount: 0 }] }] });
  assert.deepEqual(parsed.weekdays, [4, 0, 0, 0, 0, 0, 0]);
  assert.equal(parsed.activeDays, 1);
  assert.deepEqual(parsed.weeks, [4]);
});

test('stray spaces in a name are tidied, and a blank name falls back to the username', () => {
  const node = (name) => ({
    login: 'ada', databaseId: 1, name, createdAt: '2020-01-01T00:00:00Z', followers: { totalCount: 1 }, repositories: { nodes: [] },
    contributionsCollection: { contributionCalendar: { totalContributions: 0, weeks: [] } },
  });
  assert.equal(toRow(node('Ada  Lovelace ')).name, 'Ada Lovelace');
  assert.equal(toRow(node('  ')).name, 'ada');
  assert.equal(toRow(node('Ada ada@example.com')).name, 'Ada');
  assert.equal(toRow(node('ada@example.com')).name, 'ada');
});

test('the score tops out at 1000 and volume alone cannot win', () => {
  assert.equal(SCORE_PARTS.reduce((s, p) => s + p.weight, 0), 1000);
  const blank = { activeDays: 0, contributions: 0, prs: 0, reviews: 0, issues: 0, followers: 0, stars: 0 };
  assert.equal(overallScore(blank), 0);
  assert.equal(overallScore({ ...blank, contributions: 1e9 }), 250);
  assert.equal(overallScore({ activeDays: 366, contributions: 1e6, prs: 1e5, reviews: 1e5, issues: 0, followers: 1e6, stars: 1e6 }), 1000);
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

test('sparkline always has twelve bars', () => {
  assert.equal([...sparkline(Array(53).fill(0))].length, 12);
  assert.equal([...sparkline([...Array(52).fill(0), 9])].at(-1), '█');
});

test('counting private work is a second way to rank contributions, and never touches the score', () => {
  const lens = LENSES.find((l) => l.key === 'total');
  assert.equal(lens.within, 'contributions');
  const quiet = { login: 'quiet', contributions: 46, private: 1800, score: 5 }, open = { login: 'open', contributions: 900, private: 0, score: 5 };
  assert.equal(totalContributions(quiet), 1846);
  assert.deepEqual(rankBy([open, quiet], lens).map((u) => u.login), ['quiet', 'open']);
  assert.deepEqual(rankBy([quiet, open], LENSES.find((l) => l.key === 'contributions')).map((u) => u.login), ['open', 'quiet']);
  assert.equal(overallScore({ ...quiet, activeDays: 10, prs: 0, reviews: 0, issues: 0, followers: 0, stars: 0 }), overallScore({ ...quiet, private: 0, activeDays: 10, prs: 0, reviews: 0, issues: 0, followers: 0, stars: 0 }));
});
