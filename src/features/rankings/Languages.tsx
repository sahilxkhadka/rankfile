import type { CSSProperties } from 'react';
import type { Language } from '@/lib/types';

const NAMED = 4;

/** What the people on the list mostly write, as one bar like the one on a GitHub repository. */
export function Languages({ languages }: { languages: Language[] }) {
  const total = (list: Language[]) => list.reduce((sum, { count }) => sum + count, 0);
  const rest = total(languages.slice(NAMED));
  const parts = [...languages.slice(0, NAMED), ...(rest > 0 ? [{ name: 'Other', count: rest, color: 'var(--line)' }] : [])]
    .map(({ name, count, color }) => ({ name, share: `${Math.round((count / total(languages)) * 100) || '<1'}%`, style: { '--color': color, '--count': count } as CSSProperties }));
  return (
    <div className="mix">
      <h2 className="sr">Languages</h2>
      <div className="bar" aria-hidden="true">{parts.map(({ name, style }) => <i key={name} style={style} />)}</div>
      <ul>{parts.map(({ name, share, style }) => <li key={name} style={style}><i /><b>{name}</b> {share}</li>)}</ul>
    </div>
  );
}
