import { SCORE_PARTS, type Row } from '@pipeline/metrics.mjs';
import * as m from 'motion/react-m';
import { useState } from 'react';
import { Info } from '@/components/Info';
import { Link } from '@/components/Link';

const [WIDTH, HEIGHT, X, Y, REACH] = [420, 350, 210, 186, 132];
/** A point on the spoke of one part, `far` from the middle (0 to 1). */
const spot = (part: number, far: number) => { const turn = (part / SCORE_PARTS.length) * Math.PI * 2 - Math.PI / 2; return [X + Math.cos(turn) * REACH * far, Y + Math.sin(turn) * REACH * far]; };
const shape = (far: (part: number) => number) => `M${SCORE_PARTS.map((_, i) => spot(i, far(i)).map((n) => n.toFixed(1)).join(' ')).join('L')}Z`;

/** The five parts of the score as a shape for each of them, one over the other. */
export function Parts({ a, b }: { a: Row; b: Row }) {
  const [on, setOn] = useState<number | null>(null);
  const points = (u: Row, part: number) => Math.round(SCORE_PARTS[part].of(u) * SCORE_PARTS[part].weight);
  return (
    <section className="parts">
      <h2>The shape of their score{'\u00a0'}<Info label="How the score works">Five parts add up to 1,000. The further out a corner is, the closer to full marks for that part. <Link href="/how">How the score works</Link></Info></h2>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={SCORE_PARTS.map(({ label }, i) => `${label}: ${a.login} ${points(a, i)}, ${b.login} ${points(b, i)}`).join('. ')}>
        {[0.25, 0.5, 0.75, 1].map((far) => <path key={far} className="web" d={shape(() => far)} />)}
        {SCORE_PARTS.map((part, i) => { const [x, y] = spot(i, 1); return <line key={part.key} className="web" x1={X} y1={Y} x2={x} y2={y} />; })}
        {([['a', a], ['b', b]] as const).map(([side, u]) => {
          const d = shape((i) => Math.max(SCORE_PARTS[i].of(u), 0.02));
          return <m.path key={side} className={`body ${side}`} initial={{ d: shape(() => 0.02) }} whileInView={{ d }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 70, damping: 14 }} />;
        })}
        {SCORE_PARTS.map((part, i) => {
          const [x, y] = spot(i, 1);
          const middle = Math.abs(x - X) < 20;
          // Beside the corner, except at the top, where it stands over it.
          const [left, top, anchor] = middle ? [x, y - 34, 'middle' as const] : x > X ? [x + (y > Y ? -26 : 12), y + (y > Y ? 24 : -8), 'start' as const] : [x - (y > Y ? -26 : 12), y + (y > Y ? 24 : -8), 'end' as const];
          return (
            <g key={part.key} className={on === i ? 'corner-label on' : 'corner-label'} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(null)}>
              <text x={left} y={top} textAnchor={anchor}><tspan className="name">{part.label}</tspan><tspan className="a" x={left} dy="19">{points(a, i)}</tspan><tspan dx="7" className="b">{points(b, i)}</tspan></text>
              {on === i && [a, b].map((u, j) => { const [cx, cy] = spot(i, Math.max(part.of(u), 0.02)); return <circle key={j} className={j ? 'b' : 'a'} cx={cx} cy={cy} r="5.5" />; })}
            </g>
          );
        })}
      </svg>
    </section>
  );
}
