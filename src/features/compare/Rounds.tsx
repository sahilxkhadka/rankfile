import type { Row } from '@pipeline/metrics.mjs';
import * as m from 'motion/react-m';
import { num } from '@/lib/format';
import { ROUNDS, withClaude } from './rounds';

/** Every number of the two, with bars that grow out from the middle. The longer one is ahead. */
export const Rounds = ({ a, b }: { a: Row; b: Row }) => (
  <section className="rounds">
    <h2>Number by number</h2>
    <table>
      <caption className="sr">{a.login} against {b.login}</caption>
      <tbody>
        {ROUNDS.map(({ title, of, format = num }, i) => {
          const [x, y] = [of(a), of(b)];
          const most = Math.max(Math.abs(x), Math.abs(y), 1);
          const bar = (value: number) => <span aria-hidden="true"><m.i initial={{ scaleX: 0 }} whileInView={{ scaleX: Math.max(value, 0) / most }} animate={undefined} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 90, damping: 17, delay: i * 0.04 }} /></span>;
          return (
            <tr key={title}>
              <td className={x > y ? 'a won' : 'a'}>{bar(x)}<b>{format(x)}</b></td>
              <th scope="row">{title}</th>
              <td className={y > x ? 'b won' : 'b'}>{bar(y)}<b>{format(y)}</b></td>
            </tr>
          );
        })}
        <tr className="clay"><td className="a"><b>{withClaude(a)}</b></td><th scope="row">Commits with Claude</th><td className="b"><b>{withClaude(b)}</b></td></tr>
      </tbody>
    </table>
  </section>
);
