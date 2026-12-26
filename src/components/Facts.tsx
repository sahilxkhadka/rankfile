import type { ReactNode } from 'react';

export type Fact = [label: string, value: ReactNode];

/** A row of labelled values. Anything unknown is left out. */
export const Facts = ({ className, facts }: { className?: string; facts: Fact[] }) => (
  <dl className={className}>
    {facts.map(([label, value]) => value != null && value !== '' && <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>
);
