import { useDeferredValue, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { LensTabs } from '../components/LensTabs';
import { RankTable } from '../components/RankTable';
import { flag, useData, useIndex, type World } from '../lib/data';
import { LENS_NOTES, lensOf } from '../lib/metrics';

export default function Rankings() {
  const { users, boards } = useData<World>('world');
  const { countries } = useIndex();
  const [params, setParams] = useSearchParams();
  const lens = lensOf(params.get('by'));
  const region = params.get('region') ?? '';
  const language = params.get('language') ?? '';
  const go = useNavigate();
  const [text, setText] = useState('');
  const q = useDeferredValue(text.trim().toLowerCase());
  const [limit, setLimit] = useState(50);
  const set = (key: string, value: string) => { setLimit(50); setParams((p) => { if (value) p.set(key, value); else p.delete(key); return p; }, { replace: true, preventScrollReset: true }); };

  const regionOf = useMemo(() => new Map(countries.map((c) => [c.slug, c.region])), [countries]);
  const names = useMemo(() => [...countries].sort((a, b) => a.name.localeCompare(b.name)), [countries]);
  const regions = [...new Set(countries.map((c) => c.region))].sort();
  const ranked = useMemo(() => boards[lens.key].map((i) => users[i]), [boards, users, lens]);
  const languages = useMemo(() => {
    const count = new Map<string, number>();
    for (const u of ranked) if (u.language) count.set(u.language, (count.get(u.language) ?? 0) + 1);
    return [...count].sort((a, b) => b[1] - a[1]).map(([name]) => name);
  }, [ranked]);
  const places = useMemo(() => new Map(ranked.map((u, i) => [u.login, i + 1])), [ranked]);
  const list = ranked.filter((u) => (!region || regionOf.get(u.country!) === region) && (!language || u.language === language) && (!q || u.login.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)));

  return (
    <main className="page">
      <h1>World rankings</h1>
      <div className="toolbar"><LensTabs value={lens.key} onChange={(key) => set('by', key === 'score' ? '' : key)} /></div>
      <p className="lens-note">{LENS_NOTES[lens.key]}</p>
      <div className="filters">
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Find someone" aria-label="Find someone in this list" />
        <select value="" onChange={(e) => go(`/country/${e.target.value}${lens.key === 'score' ? '' : `?by=${lens.key}`}`)} aria-label="Open a country"><option value="">All countries</option>{names.map((c) => <option key={c.slug} value={c.slug}>{flag(c.iso)} {c.name}</option>)}</select>
        <select value={region} onChange={(e) => set('region', e.target.value)} aria-label="Region"><option value="">Every region</option>{regions.map((r) => <option key={r}>{r}</option>)}</select>
        <select value={language} onChange={(e) => set('language', e.target.value)} aria-label="Main language"><option value="">Every language</option>{languages.map((l) => <option key={l}>{l}</option>)}</select>
        <span role="status">{list.length} of the top {ranked.length}</span>
      </div>
      <RankTable users={list.slice(0, limit)} lens={lens} places={places} />
      {list.length > limit && <button className="button quiet" onClick={() => setLimit((n) => n + 50)}>Show 50 more</button>}
    </main>
  );
}
