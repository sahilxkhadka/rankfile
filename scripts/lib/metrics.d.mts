/** What a ranking needs to know about someone. */
export type Row = {
  login: string; id: number; name: string; country?: string; location: string; language: string | null;
  weeks: number[]; activeDays: number; streak: number; momentum: number; contributions: number; private: number; commits: number;
  reviews: number; stars: number; followers: number; score: number;
  claude?: { commits: number; total: number }; before?: number | null;
  /** The site has no page built ahead for them: theirs is filled in when it opens. */
  late?: boolean;
};
/** Everything stored about someone. */
export type User = Row & {
  company: string; since: number; prs: number; issues: number; longestStreak: number;
  weekdays: number[]; topRepo: { name: string; stars: number } | null; guest?: boolean;
};
export type Lens = { key: string; title: string; column: string; value: (u: Row) => number; keep?: (u: Row) => boolean; within?: string; /** Only in the repository's lists. On the website, fewer choices are easier. */ listed?: boolean };
export type ScorePart = { key: string; weight: number; ceiling: number; label: string; of: (u: User) => number };

export const LENSES: Lens[];
export const SCORE_PARTS: ScorePart[];
export function rankBy<T extends Row>(users: T[], lens: Lens): T[];
export function totalContributions(user: Row): number;
export function claudeCommits(user: Row): number;
export function claudeShare(user: Row): number | null;
export function streakDays(days: number): string;
export function streakText(days: number): string;
export function livesIn(location: string, city: string): boolean;
export function cityBoards(users: Row[], cities: string[], least?: number): { name: string; count: number }[];
