'use client';
import type { Row } from '@pipeline/metrics.mjs';
import { PlusIcon } from 'lucide-react';
import dynamic from 'next/dynamic';
import { Suspense, use, useDeferredValue, useMemo, useState, useTransition } from 'react';
import { BusyIcon, Loader, Veil } from '@/components/Loader';
import { Button } from '@/components/ui/button';
import { loadCountry, loadWork, pickOne } from '@/lib/load';
import { useQuery } from '@/lib/query';
import type { Place } from '@/lib/types';
import type { Pairing } from '@/server/pairings';
import { Match, Portrait } from './Match';
import { Pairings } from './Pairings';
import type { Side } from './rounds';

const Search = dynamic(() => import('@/features/search/Search').then((module) => module.Search), { ssr: false, loading: Veil });

type Props = { places: Place[]; pairings: Pairing[]; updatedAt: string };

/** Two people side by side. Who they are lives in the address, as "country/login". */
export function Compare({ places, pairings, updatedAt }: Props) {
  const [query, set] = useQuery();
  const [slot, setSlot] = useState<Side | null>(null);
  // Search stays mounted after its first use, so it can animate out.
  const [asked, setAsked] = useState(false);
  const change = (side: Side) => { setAsked(true); setSlot(side); };
  const byName = useMemo(() => new Map(places.map((place) => [place.slug, place])), [places]);
  // An address can name a country that isn't covered, which counts as nobody picked.
  const idOf = (side: Side) => { const id = query.get(side) ?? ''; return byName.has(id.split('/')[0]) ? id : ''; };
  // The two who are here stay until the next one has downloaded.
  const [a, b] = [idOf('a'), idOf('b')];
  const shown = useDeferredValue(`${a} ${b}`);
  const [picking, startPicking] = useTransition();
  const surprise = () => startPicking(async () => {
    const slugs = [...byName.keys()];
    let [one, two] = await Promise.all([a || pickOne(slugs), b || pickOne(slugs)]);
    while (two === one) two = await pickOne(slugs);
    set({ a: one, b: two });
  });
  const full = a && b;
  return (
    <>
      <div className="where">
        <h1>Compare</h1>
        {!full && <Button variant="secondary" onClick={surprise} disabled={picking}>{picking && <BusyIcon />}Pick for me</Button>}
      </div>
      <Suspense fallback={<Loader size={96} className="match-wait" />}>
        <Sides pair={shown} places={byName} updatedAt={updatedAt} change={change} swap={() => set({ a: b, b: a })} busy={shown !== `${a} ${b}`} />
      </Suspense>
      {!full && <Pairings list={pairings} places={byName} pick={(one, two) => { set({ a: one, b: two }); scrollTo({ top: 0, behavior: 'smooth' }); }} />}
      {asked && <Search open={!!slot} onClose={() => setSlot(null)} onPick={(id) => set({ [slot!]: id })} />}
    </>
  );
}

type SidesProps = { pair: string; places: Map<string, Place>; updatedAt: string; busy: boolean; change: (side: Side) => void; swap: () => void };

function Sides({ pair, places, updatedAt, busy, change, swap }: SidesProps) {
  const ids = pair.split(' ');
  // Both countries are asked for before either is waited on.
  const lists = ids.map((id) => id && loadCountry(id.split('/')[0]));
  const works = ids.map((id) => id && loadWork(id.split('/')[0]));
  const people = ids.map((id, i) => {
    const list = lists[i], work = works[i];
    if (!list || !work) return undefined;
    const [slug, login] = id.split('/');
    const rows = use(list), at = rows.findIndex((u) => u.login === login);
    return at < 0 ? undefined : { user: rows[at], place: places.get(slug)!, rank: at + 1, work: use(work)[login] ?? [] };
  });
  const [left, right] = people;
  if (left && right) return <Match a={left} b={right} updatedAt={updatedAt} busy={busy} change={change} swap={swap} />;
  return (
    <div className="seats">
      {people.map((person, i) => {
        const side: Side = i ? 'b' : 'a';
        const missing = !person && ids[i].split('/')[1];
        return person
          ? <Seat key={side} user={person.user} side={side} change={change} />
          : <button key={side} className="seat empty" onClick={() => change(side)}><i><PlusIcon /></i><b>Pick a developer</b>{missing && <span>{missing} isn't ranked now</span>}</button>;
      })}
      <span className="versus" aria-hidden="true">vs</span>
    </div>
  );
}

const Seat = ({ user, side, change }: { user: Row; side: Side; change: (side: Side) => void }) => (
  <button className={`seat ${side}`} onClick={() => change(side)}><Portrait user={user} /><b>{user.login}</b><span>Change</span></button>
);
