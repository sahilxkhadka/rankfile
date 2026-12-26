import { Compare } from '@/features/compare/Compare';
import { countries } from '@/server/atlas';
import { describe } from '@/server/seo';
import '@/styles/compare.css';

export const metadata = describe({ title: 'Compare two GitHub developers', description: 'Put any two ranked GitHub developers side by side: score, contributions, streak, code reviews, stars, followers and commits with Claude.', path: '/compare/' });

export default function ComparePage() {
  return (
    <main className="page">
      <h1>Compare</h1>
      <p className="lens-note">Pick two ranked developers to see them side by side.</p>
      <Compare slugs={countries().map((c) => c.slug)} />
    </main>
  );
}
