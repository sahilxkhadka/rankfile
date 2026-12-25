import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Face } from '../components/Face';
import { compact, flag, useIndex, type Country } from '../lib/data';

const SORTS: Record<string, [string, (c: Country) => number, (c: Country) => string]> = {
  developers: ['Most developers', (c) => c.developers, (c) => `${compact(c.developers)} developers`],
  average: ['Highest average score', (c) => c.average, (c) => `${c.average} average score`],
  claude: ['Most Claude use', (c) => (c.checked >= 5 ? c.withClaude / c.checked : -1), (c) => (c.checked >= 5 ? `${Math.round((c.withClaude / c.checked) * 100)}% of ${c.checked} use Claude` : 'Not enough checked yet')],
  entry: ['Easiest to enter', (c) => -c.entryFollowers, (c) => `${c.entryFollowers} followers to enter`],
};

export default function Countries() {
  const { countries } = useIndex();
  const [sort, setSort] = useState('developers');
  const [text, setText] = useState('');
  const [, by, note] = SORTS[sort];
  const list = useMemo(() => countries.filter((c) => c.name.toLowerCase().includes(text.trim().toLowerCase())).sort((a, b) => by(b) - by(a)), [countries, by, text]);
  return (
    <main className="page">
      <h1>{countries.length} countries</h1>
      <div className="filters">
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Filter countries" aria-label="Filter countries" />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">{Object.entries(SORTS).map(([key, [title]]) => <option key={key} value={key}>{title}</option>)}</select>
      </div>
      <ul className="cards">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((c) => (
            <motion.li key={c.slug} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: 'spring', stiffness: 360, damping: 36 }}>
              <Link to={`/country/${c.slug}`}><span className="flag">{flag(c.iso)}</span><b>{c.name}</b><span>{note(c)}</span><small><Face id={c.top.id} login={c.top.login} size={26} />{c.top.login}</small></Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!list.length && <p className="empty">No country matches “{text}”.</p>}
    </main>
  );
}
