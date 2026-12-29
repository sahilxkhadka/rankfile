import type { Row } from '@pipeline/metrics.mjs';
import { inside, num, who } from '@/lib/format';
import { at, devPath } from '@/lib/site';
import { countries, rowsOf, worldPeople } from '@/server/atlas';
import { asOf, brief } from '@/server/brief';

// The rankings as Markdown, for assistants and scripts: the same facts as the pages, without the page.
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => ['world', ...countries().map(({ slug }) => slug)].map((name) => ({ file: `${name}.md` }));

const TOP = 100;
const cell = (text: string) => text.replace(/[|\n\r]/g, ' ').trim();
const row = (u: Row, i: number) => `| ${i + 1} | [${cell(who(u))}](${at(devPath(u.country!, u))}) | ${num(u.score)} | ${num(u.contributions)} | ${num(u.followers)} | ${u.language ?? ''} |`;

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const slug = (await params).file.replace('.md', '');
  const country = countries().find((entry) => entry.slug === slug);
  const people = country ? rowsOf(slug) : worldPeople();
  const whom = `GitHub developers ${country ? inside(country.name) : 'in the world'}`;
  const text = `# Top ${Math.min(TOP, people.length)} ${whom} (${asOf()})

${brief(people, whom)}

| Rank | Developer | Score out of 1,000 | Public contributions, past year | Followers | Main language |
| ---: | --- | ---: | ---: | ---: | --- |
${people.slice(0, TOP).map(row).join('\n')}

The score is made of active days, public contributions, collaboration, followers and stars: ${at('/how/')}
Source: Rankfile, ${at(country ? `/country/${slug}/` : '/rankings/')}, from GitHub's public API. Refreshed monthly.
`;
  return new Response(text, { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
}
