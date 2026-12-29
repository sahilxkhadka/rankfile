import { Compare } from '@/features/compare/Compare';
import { countries, totals } from '@/server/atlas';
import { pairings } from '@/server/pairings';
import { describe } from '@/server/seo';
import '@/styles/compare.css';

export const metadata = describe({ title: 'Compare two GitHub developers', description: 'Put any two ranked GitHub developers against each other: their year week by week, ten numbers, the shape of their score and the open source projects they share.', path: '/compare/' });

export default function ComparePage() {
  return (
    <main className="page">
      <Compare places={countries().map(({ slug, name, iso }) => ({ slug, name, iso }))} pairings={pairings()} updatedAt={totals().updatedAt} />
    </main>
  );
}
