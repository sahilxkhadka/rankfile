import type { ReactNode } from 'react';

export type Fact = [label: string, value: ReactNode, /** What puts the value in proportion. */ note?: ReactNode];

/** A row of labelled values. Anything unknown is left out. */
export const Facts = ({ className, facts }: { className?: string; facts: Fact[] }) => (
  <dl className={className}>
    {facts.map(([label, value, note]) => value != null && value !== '' && <div key={label}><dt>{label}</dt><dd>{value}{note && <small>{note}</small>}</dd></div>)}
  </dl>
);
