import type { Row } from '@pipeline/metrics.mjs';
import { useMemo, useState, type CSSProperties } from 'react';
import { Info } from '@/components/Info';
import { Seen } from '@/components/Seen';
import { month, num } from '@/lib/format';
import { weekName, weekStarts } from '@/lib/weeks';

/** Both years on one line, one above it and one below. Point at a week, drag along it or use the arrow keys to read it. */
export function Year({ a, b, updatedAt }: { a: Row; b: Row; updatedAt: string }) {
  const count = Math.min(a.weeks.length, b.weeks.length);
  const [up, down] = [a.weeks.slice(-count), b.weeks.slice(-count)];
  const starts = useMemo(() => weekStarts(count, updatedAt), [count, updatedAt]);
  const max = Math.max(...up, ...down, 1);
  // The week where the two were furthest apart says the most, so it is the one shown first.
  const first = useMemo(() => up.reduce((best, n, i) => (Math.abs(n - down[i]) > Math.abs(up[best] - down[best]) ? i : best), 0), [up, down]);
  const [at, setAt] = useState<number | null>(null);
  const here = Math.min(at ?? first, count - 1);
  const go = (to: number) => setAt(Math.min(count - 1, Math.max(0, to)));
  const read = (e: React.PointerEvent) => { const box = e.currentTarget.getBoundingClientRect(); go(Math.floor(((e.clientX - box.left) / box.width) * count)); };
  const busier = [up.filter((n, i) => n > down[i]).length, up.filter((n, i) => n < down[i]).length];
  const lead = busier[0] >= busier[1] ? [a.login, busier[0]] : [b.login, busier[1]];
  const tall = (n: number) => `${n ? Math.max(Math.sqrt(n / max) * 50, 1).toFixed(1) : 0}%`;
  return (
    <Seen className="together">
      <h2>{busier[0] === busier[1] ? 'Equally busy, week by week' : <>{lead[0]} was busier in {lead[1]} of {count} weeks</>}{'\u00a0'}<Info label="How to read this">Public and shared private contributions in each week. Heights are a square root, so a quiet week still shows beside a very busy one.</Info></h2>
      <div className="readout" aria-hidden="true"><b className="a">{num(up[here])}</b><span>{weekName(starts[here]).replace(/ (?=\w+$)/, '\u00a0')}</span><b className="b">{num(down[here])}</b></div>
      <div className="both" role="slider" tabIndex={0} aria-label="Contributions by week" aria-valuemin={1} aria-valuemax={count} aria-valuenow={here + 1}
        aria-valuetext={`${weekName(starts[here])}: ${a.login} ${num(up[here])}, ${b.login} ${num(down[here])}`}
        onPointerMove={read} onPointerDown={read} onPointerLeave={(e) => e.pointerType === 'mouse' && setAt(null)}
        onKeyDown={(e) => { const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (step) { e.preventDefault(); go(here + step); } }}>
        {up.map((n, i) => (
          <span key={i} className={i === here ? 'at' : undefined} style={{ '--i': i } as CSSProperties}>
            <i className={n >= down[i] ? 'more' : undefined} style={{ height: tall(n) }} />
            <i className={down[i] >= n ? 'more' : undefined} style={{ height: tall(down[i]) }} />
          </span>
        ))}
      </div>
      <p className="months" aria-hidden="true">{starts.map((start, i) => i > 0 && i < count - 1 && start.getUTCMonth() !== starts[i - 1].getUTCMonth() && <span key={i} style={{ left: `${Math.round((i / count) * 1000) / 10}%` }}>{month(start)}</span>)}</p>
    </Seen>
  );
}
