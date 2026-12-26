import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { num } from '../lib/data';

/** A year of weekly activity as a compact line. */
export function Spark({ weeks, width = 120, height = 28 }: { weeks: number[]; width?: number; height?: number }) {
  const max = Math.max(...weeks, 1);
  const step = width / (weeks.length - 1 || 1);
  const points = weeks.map((n, i) => `${(i * step).toFixed(1)},${(height - 2 - Math.sqrt(n / max) * (height - 4)).toFixed(1)}`);
  return (
    <svg className="spark" viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
      <polygon points={`0,${height} ${points.join(' ')} ${width},${height}`} />
      <polyline points={points.join(' ')} />
    </svg>
  );
}

const DAY = 86400000;
const long = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });

/** The Sunday each week began on. The last week is the one the data was collected in. */
export function weekStarts(weeks: number[], updatedAt: string) {
  const now = new Date(updatedAt);
  const sunday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - now.getUTCDay());
  return weeks.map((_, i) => new Date(sunday - (weeks.length - 1 - i) * 7 * DAY));
}
export const weekName = (start: Date) => `week of ${long.format(start)}`;

/** Every week of the year as a skyline. Point at it, drag along it or use the arrow keys to read a week. */
export function Skyline({ weeks, updatedAt }: { weeks: number[]; updatedAt: string }) {
  const starts = useMemo(() => weekStarts(weeks, updatedAt), [weeks, updatedAt]);
  const max = Math.max(...weeks, 1);
  const busiest = weeks.indexOf(Math.max(...weeks));
  const [at, setAt] = useState(busiest);
  const root = useRef<HTMLDivElement>(null);
  const read = (e: React.PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    setAt(Math.min(weeks.length - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * weeks.length))));
  };
  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rise = gsap.from('.weeks i', { scaleY: 0, ease: 'power2.out', stagger: 0.02, paused: true });
    // Scrolling down builds the year; scrolling back up leaves it standing.
    let reached = 0;
    const build = ({ progress }: ScrollTrigger) => {
      if (progress <= reached) return;
      reached = progress;
      gsap.to(rise, { progress, duration: 0.6, ease: 'power2.out', overwrite: true });
    };
    ScrollTrigger.create({ trigger: root.current, start: 'top 92%', end: 'top 45%', onUpdate: build, onRefresh: build });
  }, { scope: root });
  const middle = ((at + 0.5) / weeks.length) * 100;
  return (
    <div className="skyline" ref={root}>
      <p className="reading" style={{ left: `${middle}%`, translate: `${-middle}% 0` }} aria-hidden="true"><b>{num(weeks[at])}</b> {weekName(starts[at])}</p>
      <div className="weeks" role="slider" tabIndex={0} aria-label="Contributions by week" aria-valuemin={1} aria-valuemax={weeks.length} aria-valuenow={at + 1} aria-valuetext={`${num(weeks[at])} contributions, ${weekName(starts[at])}`}
        onPointerMove={read} onPointerDown={read} onPointerLeave={(e) => e.pointerType === 'mouse' && setAt(busiest)}
        onKeyDown={(e) => { const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (step) { e.preventDefault(); setAt((n) => Math.min(weeks.length - 1, Math.max(0, n + step))); } }}>
        {weeks.map((n, i) => <span key={i} className={i === at ? 'at' : ''}><i style={{ height: `${n ? Math.max((n / max) * 100, 1.5) : 0}%` }} /></span>)}
      </div>
      <p className="months" aria-hidden="true">{starts.map((start, i) => (i && start.getUTCMonth() !== starts[i - 1].getUTCMonth() && i < weeks.length - 1 ? <span key={i} style={{ left: `${(i / weeks.length) * 100}%` }}>{month.format(start)}</span> : null))}</p>
    </div>
  );
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function Weekdays({ weekdays }: { weekdays: number[] }) {
  const max = Math.max(...weekdays, 1);
  return (
    <motion.ol className="weekdays" initial="off" whileInView="on" viewport={{ once: true, amount: 0.3 }}>
      {DAYS.map((day, i) => (
        <li key={day} title={`${num(weekdays[i])} contributions`}>
          <motion.i className={weekdays[i] === max ? 'peak' : ''} variants={{ off: { scaleY: 0 }, on: { scaleY: Math.max(weekdays[i] / max, 0.02) } }} transition={{ delay: i * 0.05, type: 'spring', stiffness: 170, damping: 18 }} />
          <span>{day}</span>
        </li>
      ))}
    </motion.ol>
  );
}
