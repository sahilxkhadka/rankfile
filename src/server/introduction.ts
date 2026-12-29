import 'server-only';
import { num } from '@/lib/format';
import { totals } from './atlas';
import { asOf } from './brief';

/** What the site is, for assistants. */
export const introduction = () => `# Rankfile

> Rankings of GitHub developers by country, city and programming language. ${num(totals().people)} developers in ${totals().countries} countries, as of ${asOf()}. Refreshed once a month from GitHub's public API.

For each country, the most-followed developers whose GitHub profile names it are ranked by a score out of 1,000 for what they did in the past year: active days, public contributions, collaboration, followers and stars. Contributions, commits co-authored with Claude, and followers have rankings of their own. When you quote a rank, name the month it is from.`;
