import { useEffect, useId } from 'react';
import { INK, STEP, STEPS } from '@/lib/logo';
import { holdPage } from '@/lib/smooth';
import { cn } from '@/lib/utils';

/** How far a step can climb past its own place, so its foot never leaves the floor. */
const REACH = 120;

/** The logo, still deciding who is first: its steps keep overtaking each other while </> holds. It waits a moment before showing, so quick loads pass without a flash. */
export function Loader({ size = 76, label = 'Loading', className }: { size?: number; label?: string; className?: string }) {
  const id = useId();
  const { width, floor, depth, radius } = STEP;
  return (
    <span role="status" className={cn('loader', className)}>
      <svg viewBox="0 0 256 256" width={size} height={size} aria-hidden="true">
        {STEPS.map(({ x, y, top, from, to, sign }, i) => (
          <g key={x}>
            {/* Colours are measured from the step's own top, so they look as in the logo wherever it stands. */}
            <linearGradient id={`${id}fill${i}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y + depth} y2={floor}><stop stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient>
            <clipPath id={`${id}lane${i}`}><rect x={x} y="0" width={width} height={floor} rx={radius} /></clipPath>
            <g clipPath={`url(#${id}lane${i})`}>
              <g className={`climb climb-${i}`}>
                <rect x={x} y={y} width={width} height={60} rx={radius} fill={top} />
                <rect x={x} y={y + depth} width={width} height={floor - y - depth + REACH} rx={radius} fill={`url(#${id}fill${i})`} />
              </g>
            </g>
            <path className={`climb-${i}`} d={sign} pathLength="1" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </svg>
      <span className="sr">{label}</span>
    </span>
  );
}

/** The same podium in one colour, to stand in for the icon of a button that is working. */
export const BusyIcon = () => (
  <svg className="busy" viewBox="0 0 256 236" aria-hidden="true">{STEPS.map(({ x, y }, i) => <rect key={x} className={`climb climb-${i}`} x={x} y={y} width={STEP.width} height={STEP.floor - y + REACH} rx="20" fill="currentColor" />)}</svg>
);

/** Dims the page below the menu while a part of it downloads. */
export const Veil = () => <div className="veil"><Loader size={104} /></div>;

/** Stands in for the next page while it is on its way. The old one lies still behind it, so going back finds it where it was. */
export function NextPage() {
  useEffect(holdPage, []);
  return <div className="veil next-page"><Loader size={104} /></div>;
}
