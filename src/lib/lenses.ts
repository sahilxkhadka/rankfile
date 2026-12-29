import { LENSES, type Lens } from '@pipeline/metrics.mjs';

/** The rankings the website offers. The repository's lists have a few more. */
export const RANKINGS = LENSES.filter((lens) => !lens.listed);
export const [OVERALL] = RANKINGS;
/** The rankings that have a tab of their own. */
export const TABS = RANKINGS.filter((lens) => !lens.within);
export const tabOf = (lens: Lens) => lens.within ?? lens.key;
export const lensOf = (key: string | null | undefined) => RANKINGS.find((lens) => lens.key === key) ?? OVERALL;
/** The tab `step` places along from this ranking's, or undefined at either end. */
export const nextTab = (lens: Lens, step: number) => TABS[TABS.findIndex(({ key }) => key === tabOf(lens)) + step]?.key;

/** What each number counts, and where that is explained in full. Followers need no explaining. */
export const ABOUT: Record<string, { says: string; more?: string }> = {
  score: { says: 'A score out of 1,000 for steady work, contributions, collaboration, followers and stars.', more: '/how' },
  contributions: { says: 'Public contributions in the past year: commits, issues, pull requests and reviews.' },
  total: { says: 'Public contributions plus the private ones people choose to share, in the past year.', more: '/how#private' },
  claude: { says: 'Public commits in the past year that name Claude as co-author.', more: '/how#claude' },
};
