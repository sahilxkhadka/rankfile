'use client';
import { useState, type CSSProperties } from 'react';
import { Link } from '@/components/Link';
import { Tabs } from '@/components/Tabs';
import { roundFlag } from '@/lib/flags';
import { num } from '@/lib/format';

export type Shelf = { title: string; links: { to: string; label: string; iso?: string; color?: string; count?: number }[] };

/** How many a phone shows before it is asked for the rest. The stylesheet hides the others. */
const FEW = 12;

/** The foot of a ranking: the way to every ranking near it. All links are in the page, so search engines can follow the ones in closed tabs too. */
export function Browse({ title, shelves }: { title: string; shelves: Shelf[] }) {
  const filled = shelves.filter(({ links }) => links.length > 0);
  const [on, setOn] = useState(filled[0].title);
  const [all, setAll] = useState(false);
  const rest = filled.find((shelf) => shelf.title === on)!.links.length;
  return (
    <section className="browse" id="browse" data-all={all || undefined}>
      <h2>{title}</h2>
      <Tabs label={title} value={on} tabs={filled.map(({ title }) => ({ key: title, label: title }))} onChange={(key) => { setOn(key); setAll(false); }} />
      {filled.map(({ title, links }) => (
        <ul key={title} hidden={title !== on} aria-label={title}>
          {links.map(({ to, label, iso, color, count }) => (
            <li key={to}><Link href={to}>{iso ? <img src={roundFlag(iso)} alt="" width={22} height={22} loading="lazy" /> : color && <i style={{ '--color': color } as CSSProperties} />}<span>{label}</span>{count !== undefined && <>{' '}<small>{num(count)}</small></>}</Link></li>
          ))}
        </ul>
      ))}
      {!all && rest > FEW && <button type="button" onClick={() => setAll(true)}>Show all {rest}</button>}
    </section>
  );
}
