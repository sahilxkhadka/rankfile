import { INK, STEP, STEPS } from '@/lib/logo';

/** Each step has a front in full colour and, behind it, the lighter top someone would stand on. */
export function Logo({ size = 34 }: { size?: number }) {
  const { width, floor, depth, radius } = STEP;
  return (
    <svg viewBox="0 0 256 256" width={size} height={size} aria-hidden="true">
      <defs>{STEPS.map(({ x, from, to }) => <linearGradient key={x} id={`step-${x}`} x2="0" y2="1"><stop stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient>)}</defs>
      {STEPS.map(({ x, y, top }) => (
        <g key={x}>
          <rect x={x} y={y} width={width} height={60} rx={radius} fill={top} />
          <rect x={x} y={y + depth} width={width} height={floor - y - depth} rx={radius} fill={`url(#step-${x})`} />
        </g>
      ))}
      <path d={STEPS.map((step) => step.sign).join('')} fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
