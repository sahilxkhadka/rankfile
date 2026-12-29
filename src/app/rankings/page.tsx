import { Arrival } from '@/features/rankings/Arrival';
import { Browse } from '@/features/rankings/Browse';
import { WorldRanking } from '@/features/rankings/WorldRanking';
import { num } from '@/lib/format';
import { StructuredData } from '@/lib/site';
import { WORLD, countries, languages, totals, worldBoard, worldPeople } from '@/server/atlas';
import { asOf, brief } from '@/server/brief';
import { describe, rankingPage } from '@/server/seo';
import { everyCountry, everyLanguage } from '@/server/shelves';
import '@/styles/rankings.css';

const PAGE = {
  title: `Top ${WORLD} GitHub developers in the world (${asOf()})`,
  description: `The top ${WORLD} GitHub developers in the world, out of ${num(totals().people)} ranked in ${totals().countries} countries: overall, and by contributions, commits with Claude and followers.`,
  path: '/rankings/',
};
export const metadata = describe({ ...PAGE, text: '/lists/world.md' });

export default function World() {
  const places = countries().map(({ slug, name, iso }) => ({ slug, name, iso }));
  const rows = worldBoard('score');
  return (
    <main>
      <StructuredData graph={[rankingPage({ ...PAGE, name: PAGE.title, people: rows.slice(0, 100) })]} />
      <Arrival title="World" about="top GitHub developers" places={places} languages={languages(rows)}>The top {WORLD} of {num(totals().people)} ranked developers, from {places.length} countries.</Arrival>
      <WorldRanking rows={rows} places={places} />
      <Browse title="GitHub rankings by country and language" shelves={[everyLanguage(), ...everyCountry()]}>{brief(worldPeople(), 'GitHub developers')}</Browse>
    </main>
  );
}
