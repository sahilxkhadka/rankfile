import { motion } from 'motion/react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { num, signed, type User } from '../lib/data';
import { claudeCommits, claudeShare, streakDays } from '../lib/metrics';
import { Face } from './Face';

const ROUNDS: [string, (u: User) => number, ((n: number) => string)?][] = [
  ['Overall score', (u) => u.score], ['Contributions', (u) => u.contributions], ['Active days', (u) => u.activeDays], ['Current streak', (u) => u.streak, streakDays],
  ['Change in 13 weeks', (u) => u.momentum, signed], ['Code reviews', (u) => u.reviews], ['Stars', (u) => u.stars], ['Followers', (u) => u.followers],
];

const claudeCell = (u: User) => (!u.claude ? 'Not checked' : claudeShare(u) === null ? 'Unclear' : num(claudeCommits(u)));

/** `change` puts a button under each person to swap them for someone else. */
export function DuelBars({ a, b, change }: { a: User; b: User; change?: (side: 'a' | 'b') => void }) {
  const wins = (x: User, y: User) => ROUNDS.filter(([, of]) => of(x) > of(y)).length;
  const corner = (u: User, w: number, side: 'a' | 'b') => (
    <div className={`corner ${side}`}>
      <Link to={`/dev/${u.country}/${u.login}`}><Face key={u.login} id={u.id} login={u.login} size={92} /><b>{u.login}</b></Link>
      <span>Ahead in {w} of {ROUNDS.length}</span>
      {change && <Button variant="secondary" size="sm" onClick={() => change(side)} aria-label={`Change ${u.login}`}>Change</Button>}
    </div>
  );
  return (
    <div className="duel">
      <div className="corners">{corner(a, wins(a, b), 'a')}<span className="versus" aria-hidden="true">vs</span>{corner(b, wins(b, a), 'b')}</div>
      <table>
        <caption className="sr">{a.login} against {b.login}</caption>
        <tbody>
          {ROUNDS.map(([title, of, format = num], i) => {
            const [x, y] = [of(a), of(b)];
            const [p, q] = [Math.max(x, 0), Math.max(y, 0)];
            const cut = p + q ? p / (p + q) : 0.5;
            return (
              <tr key={title}>
                <td className={x > y ? 'win' : ''}>{format(x)}</td>
                <th scope="row"><span>{title}</span><span className="tug" aria-hidden="true"><motion.i initial={{ scaleX: 0.5 }} whileInView={{ scaleX: cut }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 90, damping: 15, delay: i * 0.06 }} /></span></th>
                <td className={y > x ? 'win' : ''}>{format(y)}</td>
              </tr>
            );
          })}
          <tr className="neutral"><td>{claudeCell(a)}</td><th scope="row"><span>Commits with Claude</span></th><td>{claudeCell(b)}</td></tr>
        </tbody>
      </table>
    </div>
  );
}
