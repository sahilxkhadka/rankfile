import type { Metadata } from 'next';
import { About } from '@/features/rankings/About';
import { Arrival } from '@/features/rankings/Arrival';
import { CountryRanking } from '@/features/rankings/CountryRanking';
import { compact, inside, num } from '@/lib/format';
import { countries, countryPage } from '@/server/atlas';
import { StructuredData, at, breadcrumbs } from '@/lib/site';
import { describe } from '@/server/seo';
import '@/styles/rankings.css';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => countries().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, rows } = countryPage((await params).slug)!;
  const leaders = rows.slice(0, 3).map((u) => u.name).join(', ');
  return describe({
    title: `Top GitHub developers ${inside(country.name)}`,
    description: `The ${rows.length} most active GitHub developers ${inside(country.name)}, led by ${leaders}. Ranked by steady work, contributions, streaks, code reviews and commits with Claude.`,
    path: `/country/${country.slug}/`,
  });
}

export default async function CountryPage({ params }: Props) {
  const { country, rows, cities, entryFollowers } = countryPage((await params).slug)!;
  const places = countries().map(({ slug, name, iso }) => ({ slug, name, iso }));
  const path = `/country/${country.slug}/`;
  return (
    <main>
      <StructuredData graph={[
        breadcrumbs([['/rankings/', 'World rankings'], [path, country.name]]),
        { '@type': 'ItemList', name: `Top GitHub developers ${inside(country.name)}`, numberOfItems: rows.length, itemListElement: rows.slice(0, 25).map((u, i) => ({ '@type': 'ListItem', position: i + 1, name: u.name, url: at(`/dev/${country.slug}/${u.login}/`) })) },
      ]} />
      <Arrival title={country.name} country={country} places={places} facts={[['Developers', compact(country.developers)], ['Ranked', rows.length], ['Followers to get in', num(entryFollowers)]]} />
      <CountryRanking country={{ slug: country.slug, name: country.name, iso: country.iso }} rows={rows} cities={cities} />
      <About country={country} rows={rows} />
    </main>
  );
}
