import { claudeCommits, claudeShare, streakDays, type User } from '@pipeline/metrics.mjs';
import { num, signed } from '@/lib/format';

export type Stamp = { key: string; title: string; note: string };

/** What someone is known for this year, most telling first. */
export function stampsOf(u: User): Stamp[] {
  const weekend = (u.weekdays[0] + u.weekdays[6]) / (u.weekdays.reduce((a, b) => a + b, 0) || 1);
  const list: [earned: boolean, key: string, title: string, note: string][] = [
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
  return list.filter(([earned]) => earned).map(([, key, title, note]) => ({ key, title, note }));
}
