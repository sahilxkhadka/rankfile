'use client';
import type { Row } from '@pipeline/metrics.mjs';
import { PlusIcon } from 'lucide-react';
import * as m from 'motion/react-m';
import dynamic from 'next/dynamic';
import { Suspense, use, useState, useTransition } from 'react';
import { BusyIcon, Loader, Veil } from '@/components/Loader';
import { Button } from '@/components/ui/button';
import { loadCountry, pickOne } from '@/lib/load';
import { useQuery } from '@/lib/query';
import { Corner, DuelBars, type Side } from './DuelBars';

const Search = dynamic(() => import('@/features/search/Search').then((module) => module.Search), { ssr: false, loading: Veil });

/** Two people side by side. Who they are lives in the address, as "country/login". */
export function Compare({ slugs }: { slugs: string[] }) {
  const [query, set] = useQuery();
  const [slot, setSlot] = useState<Side | null>(null);
  // Search stays mounted after its first use, so it can animate out.
  const [asked, setAsked] = useState(false);
  const change = (side: Side) => { setAsked(true); setSlot(side); };
  // An address can name a country that isn't covered, which counts as nobody picked.
  const idOf = (side: Side) => { const id = query.get(side) ?? ''; return slugs.includes(id.split('/')[0]) ? id : ''; };
  const [a, b] = [idOf('a'), idOf('b')];
  const [picking, startPicking] = useTransition();
  const surprise = () => startPicking(async () => {
    let [one, two] = await Promise.all([a || pickOne(slugs), b || pickOne(slugs)]);
    while (two === one) two = await pickOne(slugs);
    set({ a: one, b: two });
  });
  return (
    <>
      {!(a && b) && (
        <div className="lens-note">
          <p>Put any two ranked developers side by side.</p>
          <Button variant="secondary" onClick={surprise} disabled={picking}>{picking && <BusyIcon />}{a || b ? 'Pick someone for me' : 'Pick two for me'}</Button>
        </div>
      )}
      <Suspense fallback={<Loader size={96} className="duel-wait" />}>
        <m.div key={a + b} initial={a || b ? { opacity: 0, y: 20 } : false} animate={{ opacity: 1, y: 0 }}><Sides a={a} b={b} change={change} /></m.div>
      </Suspense>
      {asked && <Search open={!!slot} onClose={() => setSlot(null)} onPick={(id) => set({ [slot!]: id })} />}
    </>
  );
}

function Sides({ a, b, change }: { a: string; b: string; change: (side: Side) => void }) {
  // Both countries are asked for before either is waited on.
  const lists = [a, b].map((id) => id && loadCountry(id.split('/')[0]));
  const [left, right] = [a, b].map((id, i) => { const list = lists[i]; return list ? use(list).find((u) => u.login === id.split('/')[1]) : undefined; });
  if (left && right) return <DuelBars a={left} b={right} change={change} />;
  const side = (user: Row | undefined, id: string, key: Side) => user
    ? <Corner user={user} side={key} change={change} />
    : <button className="empty-corner" onClick={() => change(key)}><i><PlusIcon /></i><b>Pick a developer</b>{id && <span>{id.split('/')[1]} isn't ranked now</span>}</button>;
  return <div className="corners">{side(left, a, 'a')}<span className="versus" aria-hidden="true">vs</span>{side(right, b, 'b')}</div>;
}
