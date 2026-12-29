import type { Metadata } from 'next';
import { Link } from '@/components/Link';
import { Arrival } from '@/features/rankings/Arrival';
import { Browse } from '@/features/rankings/Browse';
import { CountryRanking } from '@/features/rankings/CountryRanking';
import { compact, inside, list, num, plural } from '@/lib/format';
import { countries, countryPage, rowsOf } from '@/server/atlas';
import { asOf, brief } from '@/server/brief';
import { StructuredData, breadcrumbs } from '@/lib/site';
import { describe, rankingPage } from '@/server/seo';
import { aroundHere } from '@/server/shelves';
import '@/styles/rankings.css';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => countries().map(({ slug }) => ({ slug }));

function about(slug: string) {
  const { country, rows } = countryPage(slug)!;
  return {
    title: `Top ${country.ranked} GitHub developers ${inside(country.name)} (${asOf()})`,
    description: `The top ${country.ranked} GitHub developers ${inside(country.name)}, led by ${list(rows.slice(0, 3).map((u) => u.name || u.login))}. Ranked by steady work, contributions, commits with Claude and followers.`,
    path: `/country/${slug}/`,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return describe({ ...about(slug), picture: slug, text: `/lists/${slug}.md` });
}

export default async function CountryPage({ params }: Props) {
  const { country, rows, cities, languages, entryFollowers } = countryPage((await params).slug)!;
  const places = countries().map(({ slug, name, iso }) => ({ slug, name, iso }));
  const page = about(country.slug);
  const everyone = rowsOf(country.slug);
  return (
    <main>
      <StructuredData graph={[
        breadcrumbs([['/rankings/', 'World rankings'], [page.path, country.name]]),
        rankingPage({ ...page, name: page.title, people: everyone.slice(0, 50) }),
      ]} />
      <Arrival title={country.name} about="top GitHub developers" country={country} places={places} languages={languages}>
        The {num(country.ranked)} most-followed of {compact(country.developers)} developers. {plural(entryFollowers, 'follower')} {entryFollowers === 1 ? 'gets' : 'get'} you in, or <Link href="/how#join">add yourself</Link>.
      </Arrival>
      <CountryRanking country={{ slug: country.slug, name: country.name, iso: country.iso, ranked: country.ranked }} rows={rows} cities={cities} />
      <Browse title={`GitHub developers ${inside(country.name)}`} shelves={aroundHere(country.slug)}>{brief(everyone, `GitHub developers ${inside(country.name)}`)}</Browse>
    </main>
  );
}
