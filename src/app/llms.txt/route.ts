import { num } from '@/lib/format';
import { at } from '@/lib/site';
import { countries, worldLanguages } from '@/server/atlas';
import { guides } from '@/server/guides';
import { projectRows } from '@/server/projects';
import { introduction } from '@/server/introduction';

export const dynamic = 'force-static';

/** What the site holds and where, for assistants (llmstxt.org). */
export const GET = () => new Response(`${introduction()}

## Main pages

- [World ranking](${at('/lists/world.md')}): the top developers in the world
- [How it works](${at('/how/')}): where the data comes from, what the score counts, and what it can't see
- [Projects](${at('/projects/')}): ${num(projectRows().length)} open source projects ranked by stars, forks and commits in the past 30 days, with the ranked developers who work on them. As JSON: ${at('/data/projects.json')}. Those without "late" have a page at ${at('/project/{owner}/{name}/')}
- [Compare](${at('/compare/')}): two developers side by side

## Guides

${guides().map(({ slug, title, description }) => `- [${title}](${at(`/text/${slug}.md`)}): ${description}`).join('\n')}

## Countries

${countries().map(({ slug, name, ranked }) => `- [${name}](${at(`/lists/${slug}.md`)}): ${ranked} developers`).join('\n')}

## Languages

${worldLanguages().map(({ slug, name, count }) => `- [${name}](${at(`/language/${slug}/`)}): ${num(count)} developers`).join('\n')}

## Optional

- [All guides in one file](${at('/llms-full.txt')})
- A developer's page is at ${at('/dev/{country}/{username}/')}
- Every person ranked in a country, as JSON: ${at('/data/countries/{country}.json')}
`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
