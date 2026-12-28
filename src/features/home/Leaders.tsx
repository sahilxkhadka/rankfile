'use client';
import type { Row } from '@pipeline/metrics.mjs';
import { useState, useTransition, type CSSProperties } from 'react';
import { toast } from 'sonner';
import { Face } from '@/components/Face';
import { Flag } from '@/components/Flag';
import { Link } from '@/components/Link';
import { Picker } from '@/components/Picker';
import { Tabs } from '@/components/Tabs';
import { inside, num } from '@/lib/format';
import { useHomeCountry } from '@/lib/home-country';
import { loadCountry } from '@/lib/load';
import type { Place } from '@/lib/types';

export type Leader = Pick<Row, 'login' | 'id' | 'name' | 'country' | 'score' | 'weeks'>;
type Board = { place?: Place; rows: Leader[] };

/** The top ten of the world, of the visitor's own country, or of any other. */
export function Leaders({ world, places }: { world: Leader[]; places: Place[] }) {
  const home = useHomeCountry(places);
  const [{ place, rows }, setBoard] = useState<Board>({ rows: world });
  const [pending, startTransition] = useTransition();
  const show = (slug: string) => startTransition(async () => {
    const next = places.find((one) => one.slug === slug);
    try {
      const board = next ? { place: next, rows: (await loadCountry(slug)).slice(0, 10) } : { rows: world };
      startTransition(() => setBoard(board));
    } catch {
      toast("That ranking didn't load. Try again.");
    }
  });
  const elsewhere = !!place && place !== home;
  const flags = new Map(places.map(({ slug, iso }) => [slug, iso]));
  return (
    <section className="leaders" aria-busy={pending}>
      <h2 className="sr">Top ten {place ? inside(place.name) : 'in the world'}</h2>
      <Tabs
        label="Top ten in" value={place?.slug ?? 'world'} onChange={show}
        tabs={[{ key: 'world', label: 'World' }, ...(home ? [{ key: home.slug, label: <><Flag iso={home.iso} /> {home.name}</>, onReach: () => void loadCountry(home.slug) }] : [])]}
        last={{ on: elsewhere, children: <Picker label="Country" variant="tab" className={elsewhere ? 'on' : undefined} text={elsewhere ? undefined : 'Any country'} value={elsewhere ? place.slug : ''} onChange={show} options={places.map(({ slug, name, iso }) => ({ value: slug, label: name, iso }))} /> }}
      />
      <ol key={place?.slug ?? 'world'}>
        {rows.map((u, i) => (
          <li key={u.login} style={{ '--i': i } as CSSProperties}>
            <Link href={`/dev/${place?.slug ?? u.country}/${u.login}`}>
              <i>{i + 1}</i>
              <Face id={u.id} login={u.login} size={i < 3 ? 68 : 34} eager />
              <span className="who"><b>{u.login}</b>{u.name !== u.login && <small>{u.name}</small>}</span>
              <Year weeks={u.weeks} />
              {place ? <span /> : <Flag iso={flags.get(u.country!)!} />}
              <strong>{num(u.score)}</strong>
            </Link>
          </li>
        ))}
      </ol>
      <footer><span>Out of 1,000. Squares show the past year.</span><Link href={place ? `/country/${place.slug}` : '/rankings'}>{place ? `See everyone ${inside(place.name)}` : 'See the world rankings'}</Link></footer>
    </section>
  );
}

/** Their past year as contribution squares, four weeks each, shaded against their own best. */
function Year({ weeks }: { weeks: number[] }) {
  const months = Array.from({ length: 13 }, (_, i) => weeks.slice(i * 4, i * 4 + 4).reduce((sum, n) => sum + n, 0));
  const most = Math.max(...months, 1);
  return <span className="year" aria-hidden="true">{months.map((n, i) => <span key={i} style={n ? { background: `var(--grow-${Math.ceil((n / most) * 4)})` } : undefined} />)}</span>;
}
