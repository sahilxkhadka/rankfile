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

export const LENS_NOTES: Record<string, string> = {
  score: 'A score out of 1,000.',
  contributions: 'Public contributions in the past year.',
  total: 'Public and shared private work.',
  claude: 'Public commits in the past year that name Claude as co-author.',
  followers: 'People following on GitHub.',
};
/** Where the harder ones are explained. */
export const LENS_HELP: Record<string, string> = { score: '/how', total: '/how#private', claude: '/how#claude' };
