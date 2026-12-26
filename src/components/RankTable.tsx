import { AnimatePresence, motion } from 'motion/react';
import { useMemo } from 'react';
import { Link } from 'react-router';
import { flag, num, useIndex, type User } from '../lib/data';
import { claudeCommits, claudeShare, show, type Lens } from '../lib/metrics';
import { Face } from './Face';
import { Spark } from './Year';

/** `users` arrive already ranked for `lens`. */
export function RankTable({ users, lens, places, country, moves = false }: { users: User[]; lens: Lens; places?: Map<string, number>; country?: string; moves?: boolean }) {
  const { countries } = useIndex();
  const names = useMemo(() => new Map(countries.map((c) => [c.slug, c])), [countries]);
  const extra = lens.key === 'claude' ? null : 'claude';
  if (!users.length) return <p className="empty">No one matches. Try clearing a filter.</p>;
  return (
    <table className="ranks">
      <thead><tr><th scope="col">Rank</th><th scope="col">Developer</th>{!country && <th scope="col" className="wide">Country</th>}<th scope="col" className="wide">Past year</th>{extra && <th scope="col" className="wide n">With Claude</th>}<th scope="col" className="n">{lens.column}</th></tr></thead>
      <tbody>
        <AnimatePresence initial={false} mode="popLayout">
          {users.map((u, i) => {
            const rank = places?.get(u.login) ?? i + 1;
            const home = names.get(country ?? u.country!);
            const move = moves && u.before ? u.before - rank : 0;
            return (
              <motion.tr key={u.login} layout={i < 30 ? 'position' : false} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={{ type: 'spring', stiffness: 380, damping: 40 }}>
                <td className="rank">{rank}{move !== 0 && <small className={move > 0 ? 'up' : 'down'}>{move > 0 ? '▲' : '▼'}{Math.abs(move)}</small>}</td>
                <th scope="row"><Link to={`/dev/${home?.slug}/${u.login}`}><Face id={u.id} login={u.login} size={42} /><span><b>{u.login}</b><small>{u.name !== u.login ? u.name : u.language ?? ''}</small>{!country && <small className="narrow">{home && flag(home.iso)} {home?.name}</small>}</span></Link></th>
                {!country && <td className="wide"><Link to={`/country/${home?.slug}`}>{home && flag(home.iso)} {home?.name}</Link></td>}
                <td className="wide"><Spark weeks={u.weeks} /></td>
                {extra && <td className="wide n clay-text">{u.claude ? (claudeShare(u) === null ? <span title="Copies in other repositories drown out the real number">unclear</span> : num(claudeCommits(u))) : <span title="Not checked yet">·</span>}</td>}
                <td className="n value">{show(lens, u)}{lens.key === 'claude' && claudeShare(u) !== null && <small>{claudeShare(u)}% of commits</small>}</td>
              </motion.tr>
            );
          })}
        </AnimatePresence>
      </tbody>
    </table>
  );
}
