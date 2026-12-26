import { AnimatePresence, motion } from 'motion/react';
import { useMemo } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { CountryCard } from '../components/CountryCard';
import { Find } from '../components/Find';
import { Picker } from '../components/Picker';
import { compact, useIndex, type Country } from '../lib/data';
import { useKept, usePage } from '../lib/page';

const SORTS: Record<string, [string, (c: Country) => number, (c: Country) => string]> = {
  developers: ['Most developers', (c) => c.developers, (c) => `${compact(c.developers)} developers`],
  name: ['A to Z', () => 0, (c) => `${compact(c.developers)} developers`],
  average: ['Highest average score', (c) => c.average, (c) => `${c.average} average score`],
  claude: ['Most Claude use', (c) => (c.checked >= 10 ? c.withClaude / c.checked : -1), (c) => (c.checked >= 10 ? `${c.withClaude} of ${c.checked} use Claude` : 'Not enough checked yet')],
  entry: ['Easiest to enter', (c) => -c.entryFollowers, (c) => `${c.entryFollowers} followers to enter`],
};

export default function Countries() {
  usePage('Countries');
  const { countries } = useIndex();
  const [sort, setSort] = useKept('sort', 'developers');
  const [region, setRegion] = useKept('region', '');
  const [text, setText] = useKept('text', '');
  const [, by, note] = SORTS[sort];
  const regions = useMemo(() => [...new Set(countries.map((c) => c.region))].sort(), [countries]);
  const list = useMemo(() => countries
    .filter((c) => (!region || c.region === region) && c.name.toLowerCase().includes(text.trim().toLowerCase()))
    .sort((a, b) => by(b) - by(a) || a.name.localeCompare(b.name)), [countries, by, text, region]);
  return (
    <main className="page">
      <h1>Countries</h1>
      <div className="filters">
        <Find value={text} onChange={setText} label="Find a country" />
        <Picker label="Sort by" value={sort} onChange={setSort} options={Object.entries(SORTS).map(([value, [label]]) => ({ value, label }))} />
      </div>
      <ToggleGroup className="pills" aria-label="Region" value={[region || 'all']} onValueChange={([next]) => next && setRegion(next === 'all' ? '' : (next as string))}>
        <ToggleGroupItem variant="pill" value="all">Everywhere <small>{countries.length}</small></ToggleGroupItem>
        {regions.map((r) => <ToggleGroupItem key={r} variant="pill" value={r}>{r} <small>{countries.filter((c) => c.region === r).length}</small></ToggleGroupItem>)}
      </ToggleGroup>
      <ul className="cards">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((c) => (
            <motion.li key={c.slug} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={{ type: 'spring', stiffness: 360, damping: 36 }}>
              <CountryCard country={c} note={note(c)} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!list.length && <p className="empty">No country matches “{text}”.</p>}
    </main>
  );
}
