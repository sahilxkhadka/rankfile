import { claudeCommits, streakDays, totalContributions, type Row } from '@pipeline/metrics.mjs';
import { claudeHidden, claudeUnclear, num, signed } from '@/lib/format';

export type Side = 'a' | 'b';
export type Round = { title: string; of: (u: Row) => number; format?: (value: number) => string };

/** What two people are compared on, a point for each. */
export const ROUNDS: Round[] = [
  { title: 'Overall score', of: (u) => u.score },
  { title: 'Public contributions', of: (u) => u.contributions },
  { title: 'Total contributions', of: totalContributions },
  { title: 'Active days', of: (u) => u.activeDays },
  { title: 'Current streak', of: (u) => u.streak, format: streakDays },
  { title: 'Change in 13 weeks', of: (u) => u.momentum, format: signed },
  { title: 'Pull requests', of: (u) => u.prs },
  { title: 'Code reviews', of: (u) => u.reviews },
  { title: 'Stars', of: (u) => u.stars },
  { title: 'Followers', of: (u) => u.followers },
];

/** How many rounds each of them is ahead in. */
export const tally = (a: Row, b: Row) => [ROUNDS.filter(({ of }) => of(a) > of(b)).length, ROUNDS.filter(({ of }) => of(b) > of(a)).length] as const;

export const withClaude = (u: Row) => (!u.claude ? 'Not checked' : claudeHidden(u) ? 'Unknown' : claudeUnclear(u) ? 'Unclear' : num(claudeCommits(u)));
