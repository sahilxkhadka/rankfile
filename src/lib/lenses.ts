import { LENSES, type Lens } from '@pipeline/metrics.mjs';

export const [OVERALL] = LENSES;
/** The rankings that have a tab of their own. */
export const TABS = LENSES.filter((lens) => !lens.within);
export const tabOf = (lens: Lens) => lens.within ?? lens.key;
export const lensOf = (key: string | null | undefined) => LENSES.find((lens) => lens.key === key) ?? OVERALL;
/** The tab `step` places along from this ranking's, or undefined at either end. */
export const nextTab = (lens: Lens, step: number) => TABS[TABS.findIndex(({ key }) => key === tabOf(lens)) + step]?.key;

export const LENS_NOTES: Record<string, string> = {
  score: 'Steady days, volume, teamwork, reach and craft, added up to a score out of 1,000.',
  contributions: 'Public contributions in the past year.',
  total: 'Public contributions plus shared private ones.',
  claude: 'Public commits in the past year that name Claude as co-author.',
  streak: 'Days in a row with at least one contribution.',
  momentum: 'Who sped up most: the last 13 weeks against the 13 before.',
  reviews: 'Pull request reviews in the past year.',
  followers: 'People following on GitHub.',
};
