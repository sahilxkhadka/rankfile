'use client';
import { useState, useTransition } from 'react';
import { Flag } from '@/components/Flag';
import { Link } from '@/components/Link';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { inside, num } from '@/lib/format';
import { useHomeCountry } from '@/lib/home-country';
import { loadCountry } from '@/lib/load';
import type { Place } from '@/lib/types';
import { Flap } from './Flap';

export type Leader = { login: string; country: string; score: number };

/** The split-flap board: the top ten of the world, or of the visitor's own country. */
export function Board({ world, places }: { world: Leader[]; places: Place[] }) {
  const home = useHomeCountry(places);
  const [local, setLocal] = useState<Leader[] | null>(null);
  const [pending, startTransition] = useTransition();
  const turn = (to: string) => startTransition(async () => {
    const rows = to === 'home' ? (await loadCountry(home!.slug)).slice(0, 10).map((u) => ({ login: u.login, country: home!.slug, score: u.score })) : null;
    startTransition(() => setLocal(rows));
  });
  const names = new Map(places.map((place) => [place.slug, place.name]));
  const rows = local ?? world;
  return (
    <div className="departures" aria-busy={pending}>
      {home ? (
        <ToggleGroup className="scope" aria-label="Top ten in" value={[local ? 'home' : 'world']} onValueChange={([next]) => next && turn(next as string)}>
          <ToggleGroupItem variant="segment" value="world">World</ToggleGroupItem>
          <ToggleGroupItem variant="segment" value="home" onPointerEnter={() => void loadCountry(home.slug)}><Flag iso={home.iso} /> {home.name}</ToggleGroupItem>
        </ToggleGroup>
      ) : <p className="scope-name">Top ten in the world</p>}
      <ol>
        {rows.map((u, i) => (
          <li key={i}>
            <Link href={`/dev/${u.country}/${u.login}`} aria-label={`${i + 1}. ${u.login}, ${names.get(u.country)}, ${num(u.score)}`}>
              <Flap text={String(i + 1)} length={2} right delay={i * 40} />
              <Flap text={u.login} length={17} delay={i * 40} />
              <Flap text={num(u.score)} length={5} right delay={i * 40 + 90} />
            </Link>
          </li>
        ))}
      </ol>
      {local && home ? <Link className="full" href={`/country/${home.slug}`}>See everyone {inside(home.name)}</Link> : <Link className="full" href="/rankings">See the world rankings</Link>}
    </div>
  );
}
