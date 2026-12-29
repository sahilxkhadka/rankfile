'use client';
import { claudeShare, type Lens, type Row } from '@pipeline/metrics.mjs';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { FlaggedFace } from '@/components/Face';
import { Info } from '@/components/Info';
import { Link } from '@/components/Link';
import { Spark } from '@/components/Spark';
import { claudeUnclear, num, show } from '@/lib/format';
import { ABOUT, tabOf } from '@/lib/lenses';
import { devPath } from '@/lib/site';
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
  /** A fact about these people, to go with what the ranking counts. */
  note?: string;
  /** What was searched for, to mark where it matches. */
  sought?: string;
};

export function RankTable({ users, lens, places, home, moves = false, note, sought = '' }: RankTableProps) {
  const mixed = home instanceof Map;
  const claude = lens.key === 'claude';
  const counts = tabOf(lens) === 'contributions';
  return (
    <table className="ranks">
      <thead><tr><th scope="col">Rank</th><th scope="col">Developer</th><th scope="col" className="wide roomy">Past year</th><th scope="col" className="n"><About lens={lens} note={note} />{claude ? 'Commits' : lens.column}</th></tr></thead>
      <tbody>
        <AnimatePresence initial={false} mode="popLayout">
          {users.map((u, i) => {
            const rank = places.get(u.login)!;
            const place = mixed ? home.get(u.country!)! : home;
            return (
              <m.tr key={u.login} layout={i < 30 ? 'position' : false} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={{ type: 'spring', stiffness: 380, damping: 40 }}>
                <td className="rank">{rank}{moves && <Move by={u.before ? u.before - rank : 0} />}</td>
                <th scope="row"><Link href={devPath(place.slug, u)}><FlaggedFace id={u.id} login={u.login} size={42} from={mixed ? place : undefined} /><Name user={u} sought={sought} /></Link></th>
                <td className="wide roomy"><Spark weeks={u.weeks} /></td>
                <td className="n value">{show(lens, u)}{claude && !claudeUnclear(u) && <>{' '}<small>{claudeShare(u)}% of all</small></>}{counts && u.private > 0 && <>{' '}<small>{lens.within ? '' : '+'}{num(u.private)} private</small></>}</td>
              </m.tr>
            );
          })}
        </AnimatePresence>
      </tbody>
    </table>
  );
}

/** The username, with the letters that were searched for marked. The person's name shows only when that is what matched. */
function Name({ user: { login, name }, sought }: { user: Row; sought: string }) {
  const at = sought ? login.toLowerCase().indexOf(sought) : -1;
  if (at < 0) return <span><b>{login}</b>{sought && <small>{name}</small>}</span>;
  return <span><b>{login.slice(0, at)}<mark>{login.slice(at, at + sought.length)}</mark>{login.slice(at + sought.length)}</b></span>;
}

/** What the numbers in the last column count. */
function About({ lens, note }: Pick<RankTableProps, 'lens' | 'note'>) {
  const about = ABOUT[lens.key];
  return about && <Info label="What this counts">{about.says} {note} {about.more && <Link href={about.more}>How it works</Link>}</Info>;
}

const Move = ({ by }: { by: number }) => by !== 0 && <small className={by > 0 ? 'up' : 'down'}>{by > 0 ? '▲' : '▼'}{Math.abs(by)}</small>;
