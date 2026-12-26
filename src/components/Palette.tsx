import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { flag, load, useIndex, type SearchRow } from '../lib/data';
import { homeCountry } from '../lib/home';
import { scroller } from '../lib/scroll';
import { Face } from './Face';

type Hit = { key: string; to: string; title: string; note: string; id?: number; iso?: string };

export function Palette({ onClose, onPick }: { onClose: () => void; onPick?: (row: SearchRow) => void }) {
  const { countries } = useIndex();
  const [rows, setRows] = useState<SearchRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [text, setText] = useState('');
  const [at, setAt] = useState(0);
  const go = useNavigate();
  const box = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    load<SearchRow[]>('search').then(setRows, () => setFailed(true));
    box.current?.showModal();
    scroller.current?.stop();
    return () => scroller.current?.start();
  }, []);

  const hits = useMemo<(Hit & { row?: SearchRow })[]>(() => {
    const q = text.trim().toLowerCase().replace(/^@/, '');
    const names = new Map(countries.map((c) => [c.slug, c]));
    const people = (rows ?? [])
      .filter(([login, name]) => login.toLowerCase().includes(q) || name.toLowerCase().includes(q))
      .sort((a, b) => Number(b[0].toLowerCase().startsWith(q)) - Number(a[0].toLowerCase().startsWith(q)))
      .slice(0, 7)
      .map((row) => ({ key: row[0], to: `/dev/${row[2]}/${row[0]}`, title: row[0], note: [row[1], names.get(row[2])?.name].filter(Boolean).join(', '), id: row[3], row }));
    const home = q ? undefined : homeCountry(countries);
    const known = q ? countries.filter((c) => c.name.toLowerCase().includes(q)) : [...countries].sort((a, b) => Number(b === home) - Number(a === home) || b.developers - a.developers);
    const places = onPick ? [] : known.slice(0, q ? 4 : 5)
      .map((c) => ({ key: c.slug, to: `/country/${c.slug}`, title: c.name, note: `${c.ranked} ranked`, iso: c.iso }));
    return q || onPick ? [...places, ...people] : places;
  }, [text, rows, countries, onPick]);

  const pick = (hit: (typeof hits)[number] | undefined) => {
    if (!hit) return;
    onClose();
    if (onPick && hit.row) onPick(hit.row); else go(hit.to);
  };

  return (
    <motion.dialog ref={box} className="palette" aria-label="Find a developer or country" onClose={onClose} onClick={(e) => e.target === box.current && onClose()}
      initial={{ opacity: 0, y: -18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} transition={{ type: 'spring', stiffness: 420, damping: 34 }}>
      <form method="dialog"><input autoFocus value={text} placeholder={onPick ? 'GitHub username' : 'GitHub username or country'} aria-label="Search" role="combobox" aria-expanded="true" aria-controls="hits" aria-activedescendant={hits[at] && `hit-${at}`}
        onChange={(e) => { setText(e.target.value); setAt(0); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setAt((i) => Math.min(i + 1, hits.length - 1)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setAt((i) => Math.max(i - 1, 0)); }
          if (e.key === 'Enter') { e.preventDefault(); pick(hits[at]); }
        }} /><button>Close</button></form>
      {!text && !onPick && <p>Popular countries. Type a username to find a person.</p>}
      <ul id="hits" role="listbox" data-lenis-prevent>
        {hits.map((hit, i) => (
          <li key={hit.key} id={`hit-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => pick(hit)}>
            {hit.id ? <Face id={hit.id} login={hit.title} size={34} /> : <span className="flag">{flag(hit.iso!)}</span>}
            <b>{hit.title}</b><span>{hit.note}</span>
            {i === at && <motion.i layoutId="hit" className="hit" transition={{ type: 'spring', stiffness: 600, damping: 42 }} />}
          </li>
        ))}
      </ul>
      {failed && <p>Search didn't load. Close this and try again.</p>}
      {!failed && rows && text && hits.length === 0 && <p>No one ranked matches “{text}”. Rankings start from each country's most-followed developers. <a href="#/how#join" onClick={onClose}>You can add yourself</a>.</p>}
    </motion.dialog>
  );
}
