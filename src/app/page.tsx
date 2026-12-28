import { GlobeIcon, RefreshCwIcon, SearchIcon, UsersIcon } from 'lucide-react';
import type { Row } from '@pipeline/metrics.mjs';
import { claudeCommits, claudeShare } from '@pipeline/metrics.mjs';
import { Scene } from '@/components/Scene';
import { Graph, type Square } from '@/features/home/Graph';
import { Headline } from '@/features/home/Headline';
import { Leaders } from '@/features/home/Leaders';
import { SearchButton } from '@/features/search/SearchButton';
import { num } from '@/lib/format';
import { countries, totals, worldBoard } from '@/server/atlas';
import { StructuredData, at } from '@/lib/site';
import { roundFlag } from '@/server/flags';
import { describe } from '@/server/seo';
import '@/styles/home.css';

const DESCRIPTION = `See where you rank on GitHub: ${num(totals().people)} developers in ${totals().countries} countries, ranked by steady work, streaks and commits with Claude.`;
export const metadata = { ...describe({ title: 'Where do you rank on GitHub?', description: DESCRIPTION, path: '/' }), title: { absolute: 'Rankfile: where do you rank on GitHub?' } };

/** A year of weeks on a big screen. A phone shows fewer, big enough to tap (see `.squares`). */
const SQUARES = { wide: 53 * 7, narrow: 12 * 7 };

export default function Home() {
  const world = worldBoard('score', SQUARES.wide);
  const places = countries().map(({ slug, name, iso }) => ({ slug, name, iso }));
  const badge = (slug: string) => { const { name, iso } = places.find((place) => place.slug === slug)!; return { name, src: roundFlag(iso) }; };
  return (
    <main>
      <StructuredData graph={[{ '@type': 'WebSite', name: 'Rankfile', url: at('/'), description: DESCRIPTION, inLanguage: 'en' }, { '@type': 'Dataset', name: 'GitHub developer rankings by country', description: DESCRIPTION, url: at('/'), dateModified: totals().updatedAt, isAccessibleForFree: true, creator: { '@type': 'Organization', name: 'Rankfile', url: at('/') } }]} />
      <Scene play="lift" className="stage">
        <div className="pitch">
          <Headline />
          <SearchButton className="finder" aria-label="Search by username or country"><SearchIcon /><span>Username or country</span></SearchButton>
          <ul className="glance">
            <li><UsersIcon /><span>Developers</span> <b>{num(totals().people)}</b></li>
            <li><GlobeIcon /><span>Countries</span> <b>{places.length}</b></li>
            <li><RefreshCwIcon /><span>Updated</span> <b>Monthly</b></li>
          </ul>
        </div>
        <Leaders places={places} world={world.slice(0, 10).map(({ login, id, country, score, late }) => ({ login, id, country, score, late, badge: badge(country!) }))} />
      </Scene>
      <Scene play="commit" className="band coders">
        <div className="lead">
          <h2>Who codes with Claude?</h2>
          <Count top={world} className="only-wide" />
          <Count top={world.slice(0, SQUARES.narrow)} className="only-narrow" />
        </div>
        <Graph squares={world.map(square)} />
      </Scene>
    </main>
  );
}

function Count({ top, className }: { top: Row[]; className: string }) {
  const [checked, lit] = [top.filter((u) => u.claude).length, top.filter(claudeCommits).length];
  return <p className={className}>Each square is one of the world's top {top.length} developers. <b>{lit} of the {checked}</b> checked so far published a commit with Claude this year.</p>;
}

const square = (u: Row): Square => ({ login: u.login, id: u.id, country: u.country!, late: u.late, commits: u.claude ? claudeCommits(u) : null, share: claudeShare(u) });
