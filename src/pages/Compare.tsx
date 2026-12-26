import { motion } from 'motion/react';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { DuelBars } from '../components/DuelBars';
import { Search } from '../components/Search';
import { useData, useIndex, type CountryFile, type User, type World } from '../lib/data';
import { usePage } from '../lib/page';

export default function Compare() {
  usePage('Compare');
  const [params, setParams] = useSearchParams();
  const { users, boards } = useData<World>('world');
  const [slot, setSlot] = useState<'a' | 'b' | null>(null);
  const first = boards.score.map((i) => users[i]);
  const id = (u: User | undefined) => (u ? `${u.country}/${u.login}` : '');
  const a = params.get('a') ?? id(first[0]);
  const b = params.get('b') ?? id(first.find((u) => id(u) !== a));
  const pick = (value: string) => setParams({ a, b, [slot!]: value }, { replace: true });
  return (
    <main className="page">
      <h1>Compare</h1>
      <p className="lens-note">Pick any two ranked developers to see them side by side.</p>
      <Suspense fallback={<p role="status">Loading</p>}><motion.div key={a + b} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}><Match a={a} b={b} change={setSlot} /></motion.div></Suspense>
      <Search open={!!slot} onClose={() => setSlot(null)} onPick={([login, , country]) => pick(`${country}/${login}`)} />
    </main>
  );
}

type Sides = { a: string; b: string; change: (side: 'a' | 'b') => void };
const Gone = ({ change }: Pick<Sides, 'change'>) => <div className="empty"><p>One of these developers isn't ranked now. Pick someone else.</p><div className="actions"><Button variant="secondary" onClick={() => change('a')}>Change left</Button><Button variant="secondary" onClick={() => change('b')}>Change right</Button></div></div>;

function Match(sides: Sides) {
  const known = new Set(useIndex().countries.map((c) => c.slug));
  return [sides.a, sides.b].every((id) => known.has(id.split('/')[0])) ? <Both {...sides} /> : <Gone change={sides.change} />;
}

function Both({ a, b, change }: Sides) {
  const [left, right] = [useSide(a), useSide(b)];
  return left && right ? <DuelBars a={left} b={right} change={change} /> : <Gone change={change} />;
}

function useSide(id: string): User | undefined {
  const [country, login] = id.split('/');
  const user = useData<CountryFile>(`countries/${country}`).users.find((u) => u.login === login);
  return user && { ...user, country };
}
