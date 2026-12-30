import 'server-only';
import type { Shelf } from '@/features/rankings/Browse';
import { colorOf, regionOf, regions, topicsOf, worldLanguages, type Topic } from './atlas';

const country = ({ slug, name, iso }: { slug: string; name: string; iso: string }) => ({ to: `/country/${slug}/`, label: name, iso });

export const everyCountry = (): Shelf[] => regions().map(([title, places]) => ({ title, links: places.map(country) }));
export const everyLanguage = (): Shelf => ({ title: 'Languages', links: worldLanguages().map(({ slug, name, count }) => ({ to: `/language/${slug}/`, label: name, color: colorOf(name), count })) });

/** The languages and cities of a country, and its neighbours. */
export function aroundHere(slug: string): Shelf[] {
  const [region, places] = regionOf(slug);
  const of = (kind: Topic['kind']) => topicsOf(slug).filter((topic) => topic.kind === kind).map((topic) => ({ to: `/country/${slug}/${topic.slug}/`, label: topic.name, color: kind === 'language' ? colorOf(topic.name) : undefined, count: topic.count }));
  return [{ title: `More of ${region === 'Americas' ? 'the Americas' : region}`, links: places.filter((place) => place.slug !== slug).map(country) }, { title: 'Languages', links: of('language') }, { title: 'Cities', links: of('city') }];
}
