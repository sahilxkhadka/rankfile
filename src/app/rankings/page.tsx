import { Arrival } from '@/features/rankings/Arrival';
import { WorldRanking } from '@/features/rankings/WorldRanking';
import { claudeUse, num } from '@/lib/format';
import { WORLD, countries, totals, worldBoard, worldLanguages } from '@/server/atlas';
import { describe } from '@/server/seo';
import '@/styles/rankings.css';

export const metadata = describe({
  title: 'Top GitHub developers in the world',
  description: `The top ${WORLD} GitHub developers in the world, out of ${num(totals().people)} ranked: overall, and by contributions, commits with Claude, streak, code reviews and followers.`,
  path: '/rankings/',
});

export default function World() {
  const places = countries().map(({ slug, name, iso, region }) => ({ slug, name, iso, region }));
  return (
    <main>
      <Arrival title="World rankings" places={places} languages={worldLanguages()} facts={[
        ['Developers', num(totals().people), 'ranked so far'],
        ['Countries', places.length, 'one list each'],
        ['On this page', WORLD, 'per ranking'],
        ['With Claude', totals().checked > 0 && <span className="clay-text">{claudeUse(totals())}</span>, `of ${num(totals().checked)} checked`],
      ]} />
      <WorldRanking rows={worldBoard('score')} places={places} />
    </main>
  );
}
