import { useMemo, useState, useSyncExternalStore, useTransition } from 'react';
import { Link } from 'react-router';
import { flag, load, useData, useIndex, type Country, type CountryFile, type User, type World } from '../lib/data';
import { LENS_NOTES, lensOf, rankBy, show } from '../lib/metrics';
import { Flap } from './Flap';
import { LensTabs } from './LensTabs';

const query = '(max-width: 760px)';
const useSmall = () => useSyncExternalStore((cb) => { const m = matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); }, () => matchMedia(query).matches);

/** The split-flap board: the top ten of the world, or of the visitor's own country. */
export function Leaders({ home }: { home?: Country }) {
  const [key, setKey] = useState('score');
  const [local, setLocal] = useState(false);
  const [pending, startTransition] = useTransition();
  const country = local ? home : undefined;
  return (
    <div className="departures" aria-busy={pending}>
      {home && (
        <div className="scope" role="group" aria-label="Where">
          <button aria-pressed={!local} onClick={() => startTransition(() => setLocal(false))}>World</button>
          <button aria-pressed={local} onPointerEnter={() => void load(`countries/${home.slug}`)} onClick={() => startTransition(() => setLocal(true))}><span className="flag">{flag(home.iso)}</span> {home.name}</button>
        </div>
      )}
      <LensTabs value={key} onChange={setKey} />
      <p className="lens-note">{LENS_NOTES[key]}</p>
      {country ? <Local country={country} by={key} /> : <Global by={key} />}
    </div>
  );
}

function Global({ by }: { by: string }) {
  const { users, boards } = useData<World>('world');
  return <><Rows users={boards[by].slice(0, 10).map((i) => users[i])} by={by} /><Link className="full" to={`/rankings?by=${by}`}>See the top 200</Link></>;
}

function Local({ country, by }: { country: Country; by: string }) {
  const { users } = useData<CountryFile>(`countries/${country.slug}`);
  const top = useMemo(() => rankBy([...users], lensOf(by)).slice(0, 10).map((u) => ({ ...u, country: country.slug })), [users, by, country]);
  return <><Rows users={top} by={by} local /><Link className="full" to={`/country/${country.slug}?by=${by}`}>See everyone in {country.name}</Link></>;
}

/** The third column names the country, or the main language when everyone shares a country. */
function Rows({ users, by, local = false }: { users: User[]; by: string; local?: boolean }) {
  const lens = lensOf(by);
  const small = useSmall();
  const { countries } = useIndex();
  const names = useMemo(() => new Map(countries.map((c) => [c.slug, c.name])), [countries]);
  return (
    <ol key={String(small)}>
      {users.map((u, i) => (
        <li key={i}>
          <Link to={`/dev/${u.country}/${u.login}`} aria-label={`${i + 1}. ${u.login}, ${names.get(u.country!)}, ${show(lens, u)}`}>
            <Flap text={String(i + 1)} length={2} right delay={i * 40} />
            <Flap text={u.login} length={small ? 13 : 20} delay={i * 40} />
            {!small && <Flap text={(local ? u.language : names.get(u.country!)) ?? ''} length={14} delay={i * 40 + 60} />}
            <Flap text={show(lens, u)} length={small ? 6 : 8} right delay={i * 40 + 90} />
          </Link>
        </li>
      ))}
    </ol>
  );
}
