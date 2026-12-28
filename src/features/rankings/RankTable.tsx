'use client';
import { claudeCommits, claudeShare, type Lens, type Row } from '@pipeline/metrics.mjs';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { Face } from '@/components/Face';
import { Flag } from '@/components/Flag';
import { Link } from '@/components/Link';
import { Spark } from '@/components/Spark';
import { claudeUnclear, num, show } from '@/lib/format';
import { tabOf } from '@/lib/lenses';
import type { Place } from '@/lib/types';

export type RankTableProps = {
  /** In order for `lens`. */
  users: Row[];
  lens: Lens;
  places: Map<string, number>;
  /** The country everyone is in, or every country by its slug. */
  home: Place | Map<string, Place>;
  /** Whether to show how far people moved since the last refresh. */
  moves?: boolean;
};

export function RankTable({ users, lens, places, home, moves = false }: RankTableProps) {
  if (!users.length) return <p className="empty">No one matches. Try clearing a filter.</p>;
  const mixed = home instanceof Map;
  const claude = lens.key === 'claude';
  const counts = tabOf(lens) === 'contributions';
  return (
    <table className="ranks">
      <thead><tr><th scope="col">Rank</th><th scope="col">Developer</th>{mixed && <th scope="col" className="wide">Country</th>}<th scope="col" className="wide roomy">Past year</th>{!claude && <th scope="col" className="wide n">With Claude</th>}<th scope="col" className="n">{claude ? 'Commits' : lens.column}</th></tr></thead>
      <tbody>
        <AnimatePresence initial={false} mode="popLayout">
          {users.map((u, i) => {
            const rank = places.get(u.login)!;
            const place = mixed ? home.get(u.country!)! : home;
            const where = <><Flag iso={place.iso} /> {place.name}</>;
            return (
              <m.tr key={u.login} layout={i < 30 ? 'position' : false} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={{ type: 'spring', stiffness: 380, damping: 40 }}>
                <td className="rank">{rank}{moves && <Move by={u.before ? u.before - rank : 0} />}</td>
                <th scope="row"><Link href={`/dev/${place.slug}/${u.login}`}><Face id={u.id} login={u.login} size={42} /><span><b>{u.login}</b><small>{u.name !== u.login ? u.name : u.language ?? ''}</small>{mixed && <small className="narrow">{where}</small>}</span></Link></th>
                {mixed && <td className="wide"><Link href={`/country/${place.slug}`}>{where}</Link></td>}
                <td className="wide roomy"><Spark weeks={u.weeks} /></td>
                {!claude && <td className="wide n clay-text"><WithClaude user={u} /></td>}
                <td className="n value">{show(lens, u)}{claude && !claudeUnclear(u) && <small>{claudeShare(u)}% of all</small>}{counts && u.private > 0 && <small>{lens.within ? '' : '+'}{num(u.private)} private</small>}</td>
              </m.tr>
            );
          })}
        </AnimatePresence>
      </tbody>
    </table>
  );
}

const Move = ({ by }: { by: number }) => by !== 0 && <small className={by > 0 ? 'up' : 'down'}>{by > 0 ? '▲' : '▼'}{Math.abs(by)}</small>;

const WithClaude = ({ user: u }: { user: Row }) =>
  !u.claude ? <span title="Not checked yet">·</span>
    : claudeUnclear(u) ? <span title="Copies in other repositories drown out the real number">unclear</span>
      : num(claudeCommits(u));
