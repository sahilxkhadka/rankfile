import { useMemo, useState, type CSSProperties } from 'react';
import { month, num } from '@/lib/format';
import { busiest, weekName, weekStarts } from '@/lib/weeks';

/** Every week of the year as a skyline. Point at it, drag along it or use the arrow keys to read a week. */
export function Skyline({ weeks, updatedAt }: { weeks: number[]; updatedAt: string }) {
  const starts = useMemo(() => weekStarts(weeks.length, updatedAt), [weeks, updatedAt]);
  const top = busiest(weeks);
  const max = Math.max(weeks[top], 1);
  const last = weeks.length - 1;
  const [at, setAt] = useState(top);
  const go = (to: number) => setAt(Math.min(last, Math.max(0, to)));
  const read = (e: React.PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    go(Math.floor(((e.clientX - box.left) / box.width) * weeks.length));
  };
  const middle = ((at + 0.5) / weeks.length) * 100;
  return (
    <div className="skyline">
      <p className="reading" style={{ left: `${middle}%`, translate: `${-middle}% 0` }} aria-hidden="true"><b>{num(weeks[at])}</b> {at === top ? 'contributions' : weekName(starts[at])}</p>
      <div className="weeks" role="slider" tabIndex={0} aria-label="Contributions by week" aria-valuemin={1} aria-valuemax={weeks.length} aria-valuenow={at + 1} aria-valuetext={`${num(weeks[at])} contributions, ${weekName(starts[at])}`}
        onPointerMove={read} onPointerDown={read} onPointerLeave={(e) => e.pointerType === 'mouse' && setAt(top)}
        onKeyDown={(e) => { const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (step) { e.preventDefault(); go(at + step); } }}>
        {weeks.map((n, i) => <i key={i} className={i === at ? 'at' : undefined} style={{ height: `${n ? Math.max(Math.round((n / max) * 100), 2) : 0}%`, '--i': i } as CSSProperties} />)}
      </div>
      <p className="months" aria-hidden="true">{starts.map((start, i) => i > 0 && i < last && start.getUTCMonth() !== starts[i - 1].getUTCMonth() && <span key={i} style={{ left: `${Math.round((i / weeks.length) * 1000) / 10}%` }}>{month(start)}</span>)}</p>
    </div>
  );
}
