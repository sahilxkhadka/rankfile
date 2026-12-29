import { GlobeIcon, RefreshCwIcon, SearchIcon, UsersIcon } from 'lucide-react';
import type { Row } from '@pipeline/metrics.mjs';
import { claudeCommits, claudeShare } from '@pipeline/metrics.mjs';
import { Info } from '@/components/Info';
import { Link } from '@/components/Link';
import { Scene } from '@/components/Scene';
import { Graph, type Square } from '@/features/home/Graph';
import { Headline } from '@/features/home/Headline';
import { Leaders } from '@/features/home/Leaders';
import { SearchButton } from '@/features/search/SearchButton';
import { num } from '@/lib/format';
import { countries, totals, worldBoard } from '@/server/atlas';
import { StructuredData, at } from '@/lib/site';
import { PUBLISHER, describe } from '@/server/seo';
import '@/styles/home.css';

const DESCRIPTION = `See where you rank on GitHub: ${num(totals().people)} developers in ${totals().countries} countries, by overall score, contributions, commits with Claude and followers. Refreshed monthly.`;
export const metadata = { ...describe({ title: 'GitHub rankings by country: where do you rank?', description: DESCRIPTION, path: '/' }), title: { absolute: 'Rankfile: GitHub rankings by country. Where do you rank?' } };

/** A year of weeks on a big screen. A phone shows fewer, big enough to tap (see `.squares`). */
const SQUARES = { wide: 53 * 7, narrow: 12 * 7 };

export default function Home() {
  const world = worldBoard('score', SQUARES.wide);
  const places = countries().map(({ slug, name, iso }) => ({ slug, name, iso }));
  return (
    <main>
      <StructuredData graph={[
        PUBLISHER,
        { '@type': 'WebSite', name: 'Rankfile', url: at('/'), description: DESCRIPTION, inLanguage: 'en', publisher: { '@id': PUBLISHER['@id'] } },
        {
          '@type': 'Dataset', name: 'GitHub developer rankings by country', description: `${DESCRIPTION} Every person comes with their score, public contributions, active days, followers, stars and main language.`, url: at('/'),
          dateModified: totals().updatedAt, isAccessibleForFree: true, creator: { '@id': PUBLISHER['@id'] }, keywords: ['GitHub', 'developers', 'open source', 'rankings', 'countries'],
          distribution: [{ '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: at('/data/world/score.json') }, { '@type': 'DataDownload', encodingFormat: 'text/markdown', contentUrl: at('/lists/world.md') }],
        },
      ]} />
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
        <Leaders places={places} world={world.slice(0, 10).map(({ login, id, country, score, late }) => ({ login, id, country, score, late }))} />
      </Scene>
      <Scene play="commit" className="band coders">
        <h2 className="lead">Who codes with Claude?{'\u00a0'}<Info label="How to read this graph">Each square is one of the world's top developers, darker the more of their commits this year name Claude as co-author. The count leaves out anyone not checked yet. <Link href="/guides/ai-coding-top-developers/">What we found</Link></Info></h2>
        <Graph squares={world.map(square)}>
          <Count top={world} className="only-wide" />
          <Count top={world.slice(0, SQUARES.narrow)} className="only-narrow" />
        </Graph>
      </Scene>
    </main>
  );
}

function Count({ top, className }: { top: Row[]; className: string }) {
  const [checked, lit] = [top.filter((u) => u.claude).length, top.filter(claudeCommits).length];
  return <p className={className}><b>{lit} of {checked}</b> do</p>;
}

const square = (u: Row): Square => ({ login: u.login, id: u.id, country: u.country!, late: u.late, commits: u.claude ? claudeCommits(u) : null, share: claudeShare(u) });
