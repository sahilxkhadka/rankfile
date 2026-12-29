import { ChevronDownIcon } from 'lucide-react';
import { Link } from '@/components/Link';
import { roundFlag } from '@/lib/flags';
import { num } from '@/lib/format';

export type Shelf = { title: string; links: { to: string; label: string; iso?: string; count?: number }[] };

/** The foot of a ranking: what it says in a few sentences, and the way to every ranking near it. Each shelf stays closed until it is wanted. */
export const Browse = ({ title, children, shelves }: { title: string; children: string; shelves: Shelf[] }) => (
  <section className="browse" id="browse">
    <h2>{title}</h2>
    <p>{children}</p>
    <div>
      {shelves.filter(({ links }) => links.length > 0).map(({ title, links }) => (
        <details key={title} name="shelf">
          <summary>{title}<span>{links.length}</span><ChevronDownIcon aria-hidden="true" /></summary>
          <ul>{links.map(({ to, label, iso, count }) => (
            <li key={to}><Link href={to}>{iso && <img src={roundFlag(iso)} alt="" width={20} height={20} loading="lazy" />}<span>{label}</span>{count !== undefined && <small>{num(count)}</small>}</Link></li>
          ))}</ul>
        </details>
      ))}
    </div>
  </section>
);
