import type { CSSProperties } from 'react';
import { claudeUse } from '@/lib/format';
import type { Country, Row } from '@/lib/types';
import { languagesOf } from '@/lib/tally';

/** What a country's ranked developers have in common. */
export function About({ country, rows }: { country: Country; rows: Row[] }) {
  const languages = languagesOf(rows).slice(0, 5);
  if (!languages.length) return null;
  return (
    <section className="page flush about">
      <h2 className="part">How {country.name} codes</h2>
      <div className="facts">
        <div><h3>Top languages</h3><ol className="languages">{languages.map(([name, n]) => <li key={name} style={{ '--share': n / languages[0][1] } as CSSProperties}><b>{name}</b><span>{n}</span></li>)}</ol></div>
        {country.checked > 0 && <div className="clay-panel"><h3>With Claude</h3><strong>{claudeUse(country)}</strong><p>{country.checked >= 30 ? `${country.withClaude} of the ${country.checked}` : 'That many of the'} top developers checked so far published at least one commit with Claude this year.</p></div>}
      </div>
    </section>
  );
}
