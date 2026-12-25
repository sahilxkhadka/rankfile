import { useMemo, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { Face } from '../components/Face';
import { LensTabs } from '../components/LensTabs';
import { RankTable } from '../components/RankTable';
import { Weekdays } from '../components/Year';
import { Globe, startView } from '../globe/Globe';
import { claudeUse, flag, num, useCountry, useData, useIndex, type Country, type CountryFile } from '../lib/data';
import { LENS_NOTES, lensOf, livesIn, rankBy } from '../lib/metrics';

export default function CountryPage() {
  const country = useCountry(useParams().slug);
  if (!country) return <main className="page notice"><h1>No rankings here yet</h1><p>This country isn't covered. <Link to="/countries">See the ones that are</Link>.</p></main>;
  return <Ranked key={country.slug} country={country} />;
}

function Ranked({ country }: { country: Country }) {
  const { countries } = useIndex();
  const file = useData<CountryFile>(`countries/${country.slug}`);
  const [params, setParams] = useSearchParams();
  const lens = lensOf(params.get('lens'));
  const city = file.cities.find((c) => c.name === params.get('city'))?.name ?? '';
  const list = useMemo(() => rankBy(file.users.filter((u) => !city || livesIn(u.location, city)), lens), [file, lens, city]);
  const set = (key: string, value: string) => setParams((p) => { if (value) p.set(key, value); else p.delete(key); return p; }, { replace: true });
  const small = matchMedia('(max-width: 860px)').matches;
  const view = useRef(startView({ lat: country.lat, lng: country.lng, zoom: small ? 0.72 : 1.5, x: small ? 0.1 : 0.27, y: small ? -0.3 : -0.1, focus: country.slug, spin: 0 }));
  const weekdays = useMemo(() => file.users.reduce((sum, u) => sum.map((n, i) => n + u.weekdays[i]), [0, 0, 0, 0, 0, 0, 0]), [file]);
  const languages = useMemo(() => {
    const count = new Map<string, number>();
    for (const u of file.users) if (u.language) count.set(u.language, (count.get(u.language) ?? 0) + 1);
    return [...count].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [file]);
  const order = [...countries].sort((a, b) => b.developers - a.developers);
  const next = order[(order.findIndex((c) => c.slug === country.slug) + 1) % order.length];

  return (
    <main>
      <section className="arrival">
        <Globe view={view} countries={countries} />
        <div>
          <h1><span className="flag">{flag(country.iso)}</span> {country.name}</h1>
          <p>{num(file.developers)} developers name {country.name} on GitHub. The {file.users.length} below come from its most-followed, and entry takes about {num(file.entryFollowers)} followers.</p>
          <div className="podium">
            {file.users.slice(0, 3).map((u, i) => <Link key={u.login} to={`/dev/${country.slug}/${u.login}`}><Face id={u.id} login={u.login} size={i ? 56 : 76} /><b>{u.login}</b><span>{u.score}</span></Link>)}
          </div>
        </div>
      </section>
      <div className="page flush">
        <section className="facts">
          <div><h2>When they work</h2><Weekdays weekdays={weekdays} /></div>
          <div><h2>What they write</h2><ol className="languages">{languages.map(([name, n]) => <li key={name} style={{ '--share': n / languages[0][1] } as React.CSSProperties}><b>{name}</b><span>{n}</span></li>)}</ol></div>
          <div className="clay-panel"><h2>With Claude</h2>{country.checked ? <><strong>{claudeUse(country)}</strong><p>{country.checked >= 30 ? `${country.withClaude} of the ${country.checked}` : 'That many of the'} top developers checked so far shipped at least one public commit with Claude this year.</p></> : <p>Not checked yet. The next refresh picks this up.</p>}</div>
        </section>
        <LensTabs value={lens.key} onChange={(key) => set('lens', key === 'score' ? '' : key)} />
        <p className="lens-note">{LENS_NOTES[lens.key]} Updated {new Date(file.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.</p>
        {file.cities.length > 0 && (
          <div className="cities" role="group" aria-label="City">
            <button aria-pressed={!city} onClick={() => set('city', '')}>All of {country.name}</button>
            {file.cities.map((c) => <button key={c.name} aria-pressed={c.name === city} onClick={() => set('city', c.name)}>{c.name} <small>{c.count}</small></button>)}
          </div>
        )}
        <RankTable users={list} lens={lens} country={country.slug} />
        <Link className="next" to={`/country/${next.slug}`}><span>Next stop</span><b>{next.name}</b></Link>
      </div>
    </main>
  );
}
