import type { Metadata } from 'next';
import { Link } from '@/components/Link';
import { buttonVariants } from '@/components/ui/button';
import { Arrival } from '@/features/rankings/Arrival';
import { Browse } from '@/features/rankings/Browse';
import { ShortRanking } from '@/features/rankings/ShortRanking';
import { list, num } from '@/lib/format';
import { StructuredData, breadcrumbs } from '@/lib/site';
import { countries, languagePeople, topicsOf, worldLanguages } from '@/server/atlas';
import { asOf, brief } from '@/server/brief';
import { describe, rankingPage } from '@/server/seo';
import { everyLanguage } from '@/server/shelves';
import '@/styles/rankings.css';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => worldLanguages().map(({ slug }) => ({ slug }));

const TOP = 100;

function about(slug: string) {
  const { name } = worldLanguages().find((language) => language.slug === slug)!;
  const people = languagePeople(name);
  const top = people.slice(0, TOP);
  return {
    name, people, top,
    page: {
      title: `Top ${top.length} ${name} developers on GitHub (${asOf()})`,
      description: `The top ${top.length} of ${num(people.length)} ranked ${name} developers in the world, led by ${list(top.slice(0, 3).map((u) => u.name || u.login))}. Scored on steady work, contributions, collaboration, stars and followers.`,
      path: `/language/${slug}/`,
    },
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return describe({ ...about((await params).slug).page, picture: 'world' });
}

export default async function LanguagePage({ params }: Props) {
  const { slug } = await params;
  const { name, people, top, page } = about(slug);
  const from = new Set(top.map((u) => u.country));
  const places = countries().filter((country) => from.has(country.slug)).map(({ slug, name, iso }) => ({ slug, name, iso }));
  const national = countries().flatMap((country) => topicsOf(country.slug).filter((topic) => topic.kind === 'language' && topic.name === name).map(({ count }) => ({ to: `/country/${country.slug}/${slug}/`, label: country.name, iso: country.iso, count })));
  return (
    <main>
      <StructuredData graph={[breadcrumbs([['/rankings/', 'World rankings'], [page.path, name]]), rankingPage({ ...page, name: page.title, people: top })]} />
      <Arrival title={name} about="top developers on GitHub" way={<Link className={buttonVariants({ variant: 'secondary' })} href="/rankings/">See all</Link>}>
        The top {top.length} of {num(people.length)} ranked developers who write more {name} than anything else on GitHub.
      </Arrival>
      <ShortRanking people={top} home={places} />
      <Browse title={`${name} developers on GitHub`} shelves={[{ title: 'Countries', links: national }, { ...everyLanguage(), title: 'Other languages', links: everyLanguage().links.filter(({ label }) => label !== name) }]}>{brief(people, `${name} developers`, { languages: false })}</Browse>
    </main>
  );
}
