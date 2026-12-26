import { PlusIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { Suspense, use, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { Corner, DuelBars } from '../components/DuelBars';
import { Search } from '../components/Search';
import { load, useIndex, type CountryFile, type User } from '../lib/data';
import { usePage } from '../lib/page';
import { pickOne } from '../lib/wander';

type Side = 'a' | 'b';

export default function Compare() {
  usePage('Compare');
  const [params, setParams] = useSearchParams();
  const [slot, setSlot] = useState<Side | null>(null);
  const known = new Set(useIndex().countries.map((c) => c.slug));
  // An address can name a country that isn't covered, which counts as nobody picked.
  const [a, b] = (['a', 'b'] as const).map((side) => { const id = params.get(side) ?? ''; return known.has(id.split('/')[0]) ? id : ''; });
  const put = (next: Partial<Record<Side, string>>) => setParams(Object.fromEntries(Object.entries({ a, b, ...next }).filter(([, id]) => id)), { replace: true });
  const surprise = async () => {
    const one = a || (await pickOne());
    let two = b || (await pickOne());
    while (two === one) two = await pickOne();
    put({ a: one, b: two });
  };
  return (
    <main className="page">
      <h1>Compare</h1>
      <p className="lens-note">Pick two ranked developers to see them side by side.</p>
      <Suspense fallback={<p role="status">Loading</p>}>
        <motion.div key={a + b} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}><Sides a={a} b={b} change={setSlot} /></motion.div>
      </Suspense>
      {!(a && b) && <Button variant="secondary" onClick={surprise}>{a || b ? 'Pick someone for me' : 'Pick two for me'}</Button>}
      <Search open={!!slot} onClose={() => setSlot(null)} onPick={([login, , country]) => put({ [slot!]: `${country}/${login}` })} />
    </main>
  );
}

function Sides({ a, b, change }: { a: string; b: string; change: (side: Side) => void }) {
  const [left, right] = [useSide(a), useSide(b)];
  if (left && right) return <DuelBars a={left} b={right} change={change} />;
  const side = (user: User | undefined, id: string, key: Side) => user
    ? <Corner user={user} side={key} change={change} />
    : <button className="empty-corner" onClick={() => change(key)}><i><PlusIcon /></i><b>Pick a developer</b>{id && <span>{id.split('/')[1]} isn't ranked now</span>}</button>;
  return <div className="corners">{side(left, a, 'a')}<span className="versus" aria-hidden="true">vs</span>{side(right, b, 'b')}</div>;
}

function useSide(id: string): User | undefined {
  const [country, login] = id.split('/');
  // Unlike other hooks, use() may be skipped.
  const user = id ? use(load<CountryFile>(`countries/${country}`)).users.find((u) => u.login === login) : undefined;
  return user && { ...user, country };
}
