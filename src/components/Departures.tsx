import { useMemo, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router';
import { useIndex, type World } from '../lib/data';
import { LENS_NOTES, lensOf, show } from '../lib/metrics';
import { Flap } from './Flap';
import { LensTabs } from './LensTabs';

const query = '(max-width: 760px)';
const useSmall = () => useSyncExternalStore((cb) => { const m = matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); }, () => matchMedia(query).matches);

export function Departures({ users, boards }: World) {
  const [key, setKey] = useState('score');
  const lens = lensOf(key);
  const small = useSmall();
  const { countries } = useIndex();
  const names = useMemo(() => new Map(countries.map((c) => [c.slug, c])), [countries]);
  const rows = boards[key].slice(0, 10).map((i) => users[i]);
  return (
    <div className="departures">
      <LensTabs value={key} onChange={setKey} />
      <p className="lens-note">{LENS_NOTES[key]}</p>
      <ol key={String(small)}>
        {rows.map((u, i) => {
          const country = names.get(u.country!);
          return (
            <li key={i}>
              <Link to={`/dev/${u.country}/${u.login}`} aria-label={`${i + 1}. ${u.login}, ${country?.name}, ${show(lens, u)}`}>
                <Flap text={String(i + 1)} length={2} right delay={i * 55} />
                <Flap text={u.login} length={small ? 13 : 20} delay={i * 55} />
                {!small && <Flap text={country?.name ?? ''} length={14} delay={i * 55 + 80} />}
                <Flap text={show(lens, u)} length={small ? 6 : 8} right delay={i * 55 + 120} />
              </Link>
            </li>
          );
        })}
      </ol>
      <Link className="full" to={`/board?lens=${key}`}>Full board, top 200</Link>
    </div>
  );
}
