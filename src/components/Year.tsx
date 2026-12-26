import { motion } from 'motion/react';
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

/** The year wrapped into a ring: one spoke per week, this week at the top. */
export function YearRing({ weeks, children }: { weeks: number[]; children?: React.ReactNode }) {
  const max = Math.max(...weeks, 1);
  const busiest = weeks.indexOf(Math.max(...weeks));
  return (
    <figure className="year-ring">
      <svg viewBox="-110 -110 220 220" role="img" aria-label={`Weekly contributions over the past year. Busiest week: ${num(weeks[busiest])}.`}>
        {weeks.map((n, i) => {
          const turn = ((i + 1) / weeks.length) * 360;
          return (
            <g key={i} transform={`rotate(${turn})`}>
              <motion.line x1="0" x2="0" y1="-52" className={i === busiest ? 'peak' : ''} initial={{ y2: -53 }} whileInView={{ y2: -54 - 50 * Math.sqrt(n / max) }} viewport={{ once: true }} transition={{ delay: i * 0.014, type: 'spring', stiffness: 160, damping: 16 }}>
                <title>{`${weeks.length - 1 - i ? `${weeks.length - 1 - i} weeks ago` : 'This week'}: ${num(n)}`}</title>
              </motion.line>
            </g>
          );
        })}
      </svg>
      <figcaption>{children}</figcaption>
    </figure>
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

/** A thin bar that fills to `value` (0 to 1) when it scrolls into view. */
export function Meter({ value, delay = 0 }: { value: number; delay?: number }) {
  // The outer element is what gets watched: a bar scaled to zero never counts as visible.
  return (
    <motion.span className="meter" initial="off" whileInView="on" viewport={{ once: true }} aria-hidden="true">
      <motion.i variants={{ off: { scaleX: 0 }, on: { scaleX: value } }} transition={{ delay, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }} />
    </motion.span>
  );
}
