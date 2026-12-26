import { useDeferredValue, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { Find } from '../components/Find';
import { LensTabs, nextLens } from '../components/LensTabs';
import { Picker } from '../components/Picker';
import { RankTable } from '../components/RankTable';
import { useData, useIndex, type World } from '../lib/data';
import { LENS_NOTES, lensOf } from '../lib/metrics';
import { useKept, usePage } from '../lib/page';
import { useSwipe } from '../lib/swipe';

export default function Rankings() {
  usePage('World rankings');
  const { users, boards } = useData<World>('world');
  const { countries } = useIndex();
  const [params, setParams] = useSearchParams();
  const lens = lensOf(params.get('by'));
  const region = params.get('region') ?? '';
  const language = params.get('language') ?? '';
  const go = useNavigate();
  const [text, setText] = useKept('text', '');
  const q = useDeferredValue(text.trim().toLowerCase());
  const [limit, setLimit] = useKept('limit', 50);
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

  const rank = (key: string) => set('by', key === 'score' ? '' : key);
  const pane = useSwipe<HTMLDivElement>((step) => { const next = nextLens(lens.key, step); if (next) rank(next); });
  const any = (label: string, values: string[]) => [{ value: '', label }, ...values.map((value) => ({ value, label: value }))];

  return (
    <main className="page">
      <h1>World rankings</h1>
      <div className="toolbar"><LensTabs value={lens.key} onChange={rank} /></div>
      <p className="lens-note">{LENS_NOTES[lens.key]}</p>
      <div className="filters">
        <Find value={text} onChange={setText} label="Find someone" />
        <div className="pickers">
          <Picker label="Country" value="" onChange={(slug) => slug && go(`/country/${slug}${lens.key === 'score' ? '' : `?by=${lens.key}`}`)} options={[{ value: '', label: 'All countries' }, ...names.map((c) => ({ value: c.slug, label: c.name, iso: c.iso }))]} />
          <Picker label="Region" value={region} onChange={(value) => set('region', value)} options={any('Every region', regions)} />
          <Picker label="Language" value={language} onChange={(value) => set('language', value)} options={any('Every language', languages)} />
        </div>
        <span role="status">{list.length} of the top {ranked.length}</span>
      </div>
      <div ref={pane}>
        <RankTable users={list.slice(0, limit)} lens={lens} places={places} />
        {list.length > limit && <Button variant="secondary" onClick={() => setLimit((n) => n + 50)}>Show 50 more</Button>}
      </div>
    </main>
  );
}
