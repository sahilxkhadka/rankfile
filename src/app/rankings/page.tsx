import { Arrival } from '@/features/rankings/Arrival';
import { WorldRanking } from '@/features/rankings/WorldRanking';
import { num } from '@/lib/format';
import { countries, totals, worldBoard } from '@/server/atlas';
import { describe } from '@/server/seo';
import '@/styles/rankings.css';

export const metadata = describe({
  title: 'Top GitHub developers in the world',
  description: `The top 200 GitHub developers in the world, out of ${num(totals().people)} ranked: overall, and by contributions, commits with Claude, streak, code reviews and followers.`,
  path: '/rankings/',
});

export default function World() {
  const places = countries().map(({ slug, name, iso, region }) => ({ slug, name, iso, region }));
  return (
    <main>
      <Arrival title="World rankings" places={places} facts={[['Developers ranked', num(totals().people)], ['Countries', places.length]]} />
      <WorldRanking rows={worldBoard('score')} places={places} />
    </main>
  );
}
