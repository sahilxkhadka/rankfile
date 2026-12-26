import { SearchIcon } from 'lucide-react';
import type { Row } from '@pipeline/metrics.mjs';
import { claudeCommits, claudeShare } from '@pipeline/metrics.mjs';
import { Scene } from '@/components/Scene';
import { Board } from '@/features/home/Board';
import { Cabin, type Seat } from '@/features/home/Cabin';
import { Quick } from '@/features/home/Quick';
import { SearchButton } from '@/features/search/SearchButton';
import { num, plural } from '@/lib/format';
import { countries, totals, worldBoard } from '@/server/atlas';
import { StructuredData, at } from '@/lib/site';
import { describe } from '@/server/seo';
import '@/styles/home.css';

const DESCRIPTION = `See where you rank on GitHub: ${num(totals().people)} developers in ${totals().countries} countries, ranked by steady work, streaks and commits with Claude.`;
export const metadata = { ...describe({ title: 'Where do you rank on GitHub?', description: DESCRIPTION, path: '/' }), title: { absolute: 'Wander GitRank: where do you rank on GitHub?' } };

export default function Home() {
  const world = worldBoard('score');
  const places = countries().map(({ slug, name, iso }) => ({ slug, name, iso }));
  const biggest = [...countries()].sort((a, b) => b.developers - a.developers).slice(0, 5).map((c) => c.slug);
  return (
    <main>
      <StructuredData graph={[{ '@type': 'WebSite', name: 'Wander GitRank', url: at('/'), description: DESCRIPTION, inLanguage: 'en' }, { '@type': 'Dataset', name: 'GitHub developer rankings by country', description: DESCRIPTION, url: at('/'), dateModified: totals().updatedAt, isAccessibleForFree: true, creator: { '@type': 'Organization', name: 'Wander GitRank', url: at('/') } }]} />
      <Scene play="lift" className="stage">
        <div className="pitch">
          <h1 aria-label="Where do you rank on GitHub?"><em><span>Where do you</span></em><em><span>rank on GitHub?</span></em></h1>
          <p>{num(totals().people)} developers in {places.length} countries. Search for anyone, or start with a country.</p>
          <div className="search-row"><SearchButton className="finder"><SearchIcon /><span>Username or country</span><b>Search</b></SearchButton></div>
          <Quick places={places} biggest={biggest} />
        </div>
        <h2 className="sr">Top ten</h2>
        <Board places={places} world={world.slice(0, 10).map((u) => ({ login: u.login, country: u.country!, score: u.score }))} />
      </Scene>
      <Scene play="board" className="band cabin">
        <div className="lead">
          <h2>Who codes with Claude?</h2>
          {/* A phone shows a third of the plane, so its seats are big enough to tap. */}
          <Count top={world.slice(0, 180)} className="only-wide" />
          <Count top={world.slice(0, 60)} className="only-narrow" />
        </div>
        <Cabin seats={world.slice(0, 180).map(seat)} />
      </Scene>
    </main>
  );
}

function Count({ top, className }: { top: Row[]; className: string }) {
  const [checked, lit] = [top.filter((u) => u.claude).length, top.filter(claudeCommits).length];
  return <p className={className}>Each seat is one of the world's top {top.length} developers. <b>{lit} of the {checked}</b> checked so far published a commit with Claude this year.</p>;
}

function seat(u: Row): Seat {
  const [count, share] = [claudeCommits(u), claudeShare(u)];
  const note = !u.claude ? 'Not checked yet' : !count ? 'No public commits with Claude this year'
    : share === null ? 'Uses Claude, count unclear' : `${plural(count, 'commit')} with Claude, ${share}% of the total`;
  return { login: u.login, id: u.id, country: u.country!, fill: count ? Math.round(25 + (share ?? 0) * 0.75) : 0, note };
}
