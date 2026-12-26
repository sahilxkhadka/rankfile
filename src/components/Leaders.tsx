import { useMemo, useState, useTransition } from 'react';
import { Link } from 'react-router';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { flag, inside, load, useData, useIndex, type Country, type CountryFile, type User, type World } from '../lib/data';
import { useMedia } from '../lib/media';
import { LENSES, rankBy, show } from '../lib/metrics';
import { Flap } from './Flap';

const [OVERALL] = LENSES;

/** The split-flap board: the top ten of the world, or of the visitor's own country. */
export function Leaders({ home }: { home?: Country }) {
  const [local, setLocal] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <div className="departures" aria-busy={pending}>
      {home ? (
        <ToggleGroup className="scope" aria-label="Top ten in" value={[local ? 'home' : 'world']} onValueChange={([next]) => next && startTransition(() => setLocal(next === 'home'))}>
          <ToggleGroupItem variant="segment" value="world">World</ToggleGroupItem>
          <ToggleGroupItem variant="segment" value="home" onPointerEnter={() => void load(`countries/${home.slug}`)}><span className="flag">{flag(home.iso)}</span> {home.name}</ToggleGroupItem>
        </ToggleGroup>
      ) : <p className="scope-name">Top ten in the world</p>}
      {local && home ? <Local country={home} /> : <Global />}
    </div>
  );
}

function Global() {
  const { users, boards } = useData<World>('world');
  return <><Rows users={boards.score.slice(0, 10).map((i) => users[i])} /><Link className="full" to="/rankings">See the world rankings</Link></>;
}

function Local({ country }: { country: Country }) {
  const { users } = useData<CountryFile>(`countries/${country.slug}`);
  const top = useMemo(() => rankBy([...users], OVERALL).slice(0, 10).map((u) => ({ ...u, country: country.slug })), [users, country]);
  return <><Rows users={top} /><Link className="full" to={`/country/${country.slug}`}>See everyone {inside(country.name)}</Link></>;
}

function Rows({ users }: { users: User[] }) {
  const small = useMedia('(max-width: 760px)');
  const { countries } = useIndex();
  const names = useMemo(() => new Map(countries.map((c) => [c.slug, c.name])), [countries]);
  return (
    <ol key={String(small)}>
      {users.map((u, i) => (
        <li key={i}>
          <Link to={`/dev/${u.country}/${u.login}`} aria-label={`${i + 1}. ${u.login}, ${names.get(u.country!)}, ${show(OVERALL, u)}`}>
            <Flap text={String(i + 1)} length={2} right delay={i * 40} />
            <Flap text={u.login} length={small ? 14 : 17} delay={i * 40} />
            <Flap text={show(OVERALL, u)} length={5} right delay={i * 40 + 90} />
          </Link>
        </li>
      ))}
    </ol>
  );
}
