import { AnimatePresence, motion } from 'motion/react';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'react-router';
import { DuelBars } from '../components/DuelBars';
import { Palette } from '../components/Palette';
import { useData, useIndex, type CountryFile, type User, type World } from '../lib/data';

export default function Duel() {
  const [params, setParams] = useSearchParams();
  const { users, boards } = useData<World>('world');
  const [slot, setSlot] = useState<'a' | 'b' | null>(null);
  const first = boards.score.map((i) => users[i]);
  const id = (u: User | undefined) => (u ? `${u.country}/${u.login}` : '');
  const a = params.get('a') ?? id(first[0]);
  const b = params.get('b') ?? id(first.find((u) => id(u) !== a));
  const pick = (value: string) => setParams({ a, b, [slot!]: value }, { replace: true });
  return (
    <main className="page duel-page">
      <h1>Duel</h1>
      <div className="actions"><button className="button quiet" onClick={() => setSlot('a')}>Change left</button><button className="button quiet" onClick={() => setSlot('b')}>Change right</button><button className="button quiet" onClick={() => setParams({ a: b, b: a }, { replace: true })}>Swap sides</button></div>
      <Suspense fallback={<p role="status">Loading</p>}><motion.div key={a + b} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}><Match a={a} b={b} /></motion.div></Suspense>
      <AnimatePresence>{slot && <Palette onClose={() => setSlot(null)} onPick={([login, , country]) => pick(`${country}/${login}`)} />}</AnimatePresence>
    </main>
  );
}

function Match({ a, b }: { a: string; b: string }) {
  const known = new Set(useIndex().countries.map((c) => c.slug));
  if (![a, b].every((id) => known.has(id.split('/')[0]))) return <p className="empty">One of these developers isn't ranked now. Pick someone else.</p>;
  return <Sides a={a} b={b} />;
}

function Sides({ a, b }: { a: string; b: string }) {
  const [left, right] = [useSide(a), useSide(b)];
  if (!left || !right) return <p className="empty">One of these developers isn't ranked now. Pick someone else.</p>;
  return <DuelBars a={left} b={right} />;
}

function useSide(id: string): User | undefined {
  const [country, login] = id.split('/');
  const user = useData<CountryFile>(`countries/${country}`).users.find((u) => u.login === login);
  return user && { ...user, country };
}
