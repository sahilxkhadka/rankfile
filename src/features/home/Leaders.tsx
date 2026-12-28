'use client';
import type { Row } from '@pipeline/metrics.mjs';
import { useState, useTransition, type CSSProperties } from 'react';
import { toast } from 'sonner';
import { FlaggedFace } from '@/components/Face';
import { Link } from '@/components/Link';
import { Loader } from '@/components/Loader';
import { Picker } from '@/components/Picker';
import { Tabs } from '@/components/Tabs';
import { inside, num } from '@/lib/format';
import { loadCountry } from '@/lib/load';
import { devPath } from '@/lib/site';
import type { Place } from '@/lib/types';

export type Leader = Pick<Row, 'login' | 'id' | 'country' | 'score' | 'late'>;
type Board = { place?: Place; rows: Leader[] };

/** The top ten of the world or of any country. */
export function Leaders({ world, places }: { world: Leader[]; places: Place[] }) {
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
  return (
    <section className="leaders" aria-busy={pending}>
      <h2 className="sr">Top ten {place ? inside(place.name) : 'in the world'}</h2>
      <Tabs
        label="Top ten in" value={place?.slug ?? 'world'} onChange={show}
        tabs={[{ key: 'world', label: 'World' }]}
        last={{ on: !!place, children: <Picker label="Country" variant="tab" className={place ? 'on' : undefined} text={place ? undefined : 'Any country'} value={place?.slug ?? ''} onChange={show} options={places.map(({ slug, name, iso }) => ({ value: slug, label: name, iso }))} /> }}
      />
      {pending && <Loader size={88} />}
      <ol key={place?.slug ?? 'world'}>
        {rows.map((u, i) => (
          <li key={u.login} style={{ '--i': i } as CSSProperties}>
            <Link href={devPath(place?.slug ?? u.country!, u)}>
              <i>{i + 1}</i>
              <FlaggedFace id={u.id} login={u.login} size={i < 3 ? 72 : 36} from={place ? undefined : places.find(({ slug }) => slug === u.country)} eager />
              <b>{u.login}</b>
              <strong>{num(u.score)}</strong>
            </Link>
          </li>
        ))}
      </ol>
      <footer><span>Scored out of 1,000.</span><Link href={place ? `/country/${place.slug}` : '/rankings'}>{place ? `See everyone ${inside(place.name)}` : 'See the world rankings'}</Link></footer>
    </section>
  );
}
