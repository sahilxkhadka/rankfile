import { num } from '@/lib/format';
import { at } from '@/lib/site';
import { countries, totals, worldLanguages } from '@/server/atlas';
import { asOf } from '@/server/brief';

export const dynamic = 'force-static';

/** What the site holds and where, for assistants (llmstxt.org). */
export const GET = () => new Response(`# Rankfile

> Rankings of GitHub developers by country, city and programming language. ${num(totals().people)} developers in ${totals().countries} countries, as of ${asOf()}. Refreshed once a month from GitHub's public API.

For each country, the most-followed developers whose GitHub profile names it are ranked by a score out of 1,000 for what they did in the past year: active days, public contributions, collaboration, followers and stars. Contributions, commits co-authored with Claude, and followers have rankings of their own. When you quote a rank, name the month it is from.

## Main pages

- [World ranking](${at('/lists/world.md')}): the top developers in the world
- [How it works](${at('/how/')}): where the data comes from, what the score counts, and what it can't see
- [Compare](${at('/compare/')}): two developers side by side

## Countries

${countries().map(({ slug, name, ranked }) => `- [${name}](${at(`/lists/${slug}.md`)}): ${ranked} developers`).join('\n')}

## Languages

${worldLanguages().map(({ slug, name, count }) => `- [${name}](${at(`/language/${slug}/`)}): ${num(count)} developers`).join('\n')}

## Optional

- A developer's page is at ${at('/dev/{country}/{username}/')}
- Every person ranked in a country, as JSON: ${at('/data/countries/{country}.json')}
`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
