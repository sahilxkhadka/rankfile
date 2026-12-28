'use client';
import { totalContributions, claudeCommits, streakDays, type Row } from '@pipeline/metrics.mjs';
import * as m from 'motion/react-m';
import { Face } from '@/components/Face';
import { Link } from '@/components/Link';
import { Button } from '@/components/ui/button';
import { claudeUnclear, num, signed } from '@/lib/format';
import { devPath } from '@/lib/site';

const ROUNDS: [string, (u: Row) => number, ((n: number) => string)?][] = [
  ['Overall score', (u) => u.score], ['Public contributions', (u) => u.contributions], ['Total contributions', totalContributions], ['Active days', (u) => u.activeDays], ['Current streak', (u) => u.streak, streakDays],
  ['Change in 13 weeks', (u) => u.momentum, signed], ['Code reviews', (u) => u.reviews], ['Stars', (u) => u.stars], ['Followers', (u) => u.followers],
];

const claudeCell = (u: Row) => (!u.claude ? 'Not checked' : claudeUnclear(u) ? 'Unclear' : num(claudeCommits(u)));

export type Side = 'a' | 'b';

/** One of the two people, with a button to swap them for someone else. */
export const Corner = ({ user: u, side, note, change }: { user: Row; side: Side; note?: string; change: (side: Side) => void }) => (
  <div className={`corner ${side}`}>
    <Link href={devPath(u.country!, u)}><Face key={u.login} id={u.id} login={u.login} size={92} /><b>{u.login}</b></Link>
    {note && <span>{note}</span>}
    <Button variant="secondary" onClick={() => change(side)} aria-label={`Change ${u.login}`}>Change</Button>
  </div>
);

export function DuelBars({ a, b, change }: { a: Row; b: Row; change: (side: Side) => void }) {
  const wins = (x: Row, y: Row) => `Ahead in ${ROUNDS.filter(([, of]) => of(x) > of(y)).length} of ${ROUNDS.length}`;
  return (
    <div className="duel">
      <div className="corners"><Corner user={a} side="a" note={wins(a, b)} change={change} /><span className="versus" aria-hidden="true">vs</span><Corner user={b} side="b" note={wins(b, a)} change={change} /></div>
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
                <th scope="row"><span>{title}</span><span className="tug" aria-hidden="true"><m.i initial={{ scaleX: 0.5 }} whileInView={{ scaleX: cut }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 90, damping: 15, delay: i * 0.06 }} /></span></th>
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
