import { LENSES as RAW, SCORE_PARTS as PARTS, claudeCommits as withClaude, claudeShare as share, livesIn as lives, rankBy as rank, streakDays } from '../../scripts/lib/metrics.mjs';
import { num, signed, type User } from './data';

// The website and the data pipeline share one implementation of every metric.
export type Lens = { key: string; title: string; column: string; unit: string; value: (u: User) => number; keep?: (u: User) => boolean };
export const LENSES = RAW as unknown as Lens[];
export const SCORE_PARTS = PARTS as unknown as { key: string; weight: number; ceiling: number; label: string; of: (u: User) => number }[];
export { streakDays };
export const claudeCommits = withClaude as (u: User) => number;
export const claudeShare = share as (u: User) => number | null;
export const rankBy = rank as unknown as (users: User[], lens: Lens) => User[];
export const livesIn = lives as (location: string, city: string) => boolean;
export const lensOf = (key: string | null) => LENSES.find((l) => l.key === key) ?? LENSES[0];
export const show = (lens: Lens, u: User) => (lens.key === 'momentum' ? signed(u.momentum) : lens.key === 'streak' ? `${streakDays(u.streak)}${lens.unit}` : `${num(lens.value(u))}${lens.unit}`);

export const LENS_NOTES: Record<string, string> = {
  score: 'Steady days, volume, teamwork, reach and craft, added up to a score out of 1,000.',
  contributions: 'Public contributions in the past year.',
  claude: 'Public commits in the past year that name Claude as co-author.',
  streak: 'Days in a row with at least one contribution.',
  momentum: 'Who sped up most: the last 13 weeks against the 13 before.',
  reviews: 'Pull request reviews in the past year.',
  followers: 'People following on GitHub.',
};

export type Stamp = { key: string; title: string; note: string };
export function stamps(u: User): Stamp[] {
  const weekTotal = u.weekdays.reduce((a, b) => a + b, 0) || 1;
  const weekend = (u.weekdays[0] + u.weekdays[6]) / weekTotal;
  const list: [boolean, string, string, string][] = [
    [u.longestStreak >= 100, 'streak', 'Long haul', `${streakDays(u.longestStreak)} days in a row`],
    [u.activeDays >= 330, 'year', 'All seasons', `Active ${u.activeDays} days this year`],
    [claudeCommits(u) >= 25 && claudeShare(u) !== null, 'claude', 'Co-pilot', `${num(claudeCommits(u))} commits with Claude`],
    [u.momentum >= 50, 'climb', 'Climbing', `${signed(u.momentum)} in 13 weeks`],
    [u.reviews >= 200, 'review', 'Second pair of eyes', `${num(u.reviews)} reviews`],
    [u.stars >= 10000, 'stars', 'Star carrier', `${num(u.stars)} stars`],
    [u.since <= 2010, 'early', 'Early boarding', `On GitHub since ${u.since}`],
    [weekend >= 0.32 && u.contributions > 200, 'weekend', 'Weekend pilot', `${Math.round(weekend * 100)}% on weekends`],
    [weekend <= 0.06 && u.contributions > 200, 'weekday', 'Clean desk', `${Math.round((1 - weekend) * 100)}% on weekdays`],
  ];
  return list.filter(([ok]) => ok).map(([, key, title, note]) => ({ key, title, note }));
}
