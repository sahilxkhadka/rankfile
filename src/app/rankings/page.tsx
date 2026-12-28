import { Arrival } from '@/features/rankings/Arrival';
import { WorldRanking } from '@/features/rankings/WorldRanking';
import { num } from '@/lib/format';
import { WORLD, countries, languages, totals, worldBoard } from '@/server/atlas';
import { describe } from '@/server/seo';
import '@/styles/rankings.css';

export const metadata = describe({
  title: 'Top GitHub developers in the world',
  description: `The top ${WORLD} GitHub developers in the world, out of ${num(totals().people)} ranked: overall, and by contributions, commits with Claude and followers.`,
  path: '/rankings/',
});

export default function World() {
  const places = countries().map(({ slug, name, iso }) => ({ slug, name, iso }));
  const rows = worldBoard('score');
  return (
    <main>
      <Arrival title="World" places={places} languages={languages(rows)}>The top {WORLD} of {num(totals().people)} ranked developers, from {places.length} countries.</Arrival>
      <WorldRanking rows={rows} places={places} />
    </main>
  );
}
