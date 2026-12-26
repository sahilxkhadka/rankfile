import { LENSES } from '@pipeline/metrics.mjs';

export const [OVERALL] = LENSES;
export const lensOf = (key: string | null | undefined) => LENSES.find((lens) => lens.key === key) ?? OVERALL;
/** The ranking `step` places along from this one, or undefined at either end. */
export const nextLens = (key: string, step: number) => LENSES[LENSES.findIndex((lens) => lens.key === key) + step]?.key;

export const LENS_NOTES: Record<string, string> = {
  score: 'Steady days, volume, teamwork, reach and craft, added up to a score out of 1,000.',
  contributions: 'Public contributions in the past year.',
  claude: 'Public commits in the past year that name Claude as co-author.',
  streak: 'Days in a row with at least one contribution.',
  momentum: 'Who sped up most: the last 13 weeks against the 13 before.',
  reviews: 'Pull request reviews in the past year.',
  followers: 'People following on GitHub.',
};
