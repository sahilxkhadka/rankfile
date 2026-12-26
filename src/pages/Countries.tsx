import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { CountryCard } from '../components/CountryCard';
import { compact, useIndex, type Country } from '../lib/data';

const SORTS: Record<string, [string, (c: Country) => number, (c: Country) => string]> = {
  developers: ['Most developers', (c) => c.developers, (c) => `${compact(c.developers)} developers`],
  name: ['A to Z', () => 0, (c) => `${compact(c.developers)} developers`],
  average: ['Highest average score', (c) => c.average, (c) => `${c.average} average score`],
  claude: ['Most Claude use', (c) => (c.checked >= 10 ? c.withClaude / c.checked : -1), (c) => (c.checked >= 10 ? `${c.withClaude} of ${c.checked} use Claude` : 'Not enough checked yet')],
  entry: ['Easiest to enter', (c) => -c.entryFollowers, (c) => `${c.entryFollowers} followers to enter`],
};

export default function Countries() {
  const { countries } = useIndex();
  const [sort, setSort] = useState('developers');
  const [region, setRegion] = useState('');
  const [text, setText] = useState('');
  const [, by, note] = SORTS[sort];
  const regions = useMemo(() => [...new Set(countries.map((c) => c.region))].sort(), [countries]);
  const list = useMemo(() => countries
    .filter((c) => (!region || c.region === region) && c.name.toLowerCase().includes(text.trim().toLowerCase()))
    .sort((a, b) => by(b) - by(a) || a.name.localeCompare(b.name)), [countries, by, text, region]);
  return (
    <main className="page">
      <h1>Countries</h1>
      <div className="filters">
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Find a country" aria-label="Find a country" />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">{Object.entries(SORTS).map(([key, [title]]) => <option key={key} value={key}>{title}</option>)}</select>
      </div>
      <div className="pills" role="group" aria-label="Region">
        <button aria-pressed={!region} onClick={() => setRegion('')}>Everywhere <small>{countries.length}</small></button>
        {regions.map((r) => <button key={r} aria-pressed={r === region} onClick={() => setRegion(r)}>{r} <small>{countries.filter((c) => c.region === r).length}</small></button>)}
      </div>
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
