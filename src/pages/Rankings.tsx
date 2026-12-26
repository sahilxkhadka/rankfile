import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { useDeferredValue, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { Crumbs } from '../components/Crumbs';
import { Find } from '../components/Find';
import { LensTabs, nextLens } from '../components/LensTabs';
import { Picker } from '../components/Picker';
import { RankTable } from '../components/RankTable';
import { Weekdays } from '../components/Year';
import { claudeUse, compact, flag, inside, num, useCountry, useData, useIndex, type Country, type CountryFile, type User, type World as WorldFile } from '../lib/data';
import { LENS_NOTES, lensOf, livesIn, rankBy, type Lens } from '../lib/metrics';
import { useKept, usePage } from '../lib/page';
import { useSwipe } from '../lib/swipe';

/** One page for every ranking: the world, or whichever country is picked. */
export default function Rankings() {
  const { slug } = useParams();
  const country = useCountry(slug);
  if (slug && !country) return <main className="page notice"><h1>No rankings here yet</h1><p>This country isn't covered. <Link to="/rankings">See the world rankings</Link> and pick another.</p></main>;
  return country ? <Local country={country} /> : <World />;
}

/** The ranking and its filters live in the address, so a view can be shared. */
function useFilters() {
  const [params, setParams] = useSearchParams();
  const set = (key: string, value: string) => setParams((p) => { if (value) p.set(key, value); else p.delete(key); return p; }, { replace: true, preventScrollReset: true });
  return { get: (key: string) => params.get(key) ?? '', set, lens: lensOf(params.get('by')) };
}

const tally = (users: User[]) => {
  const count = new Map<string, number>();
  for (const u of users) if (u.language) count.set(u.language, (count.get(u.language) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]);
};
const any = (label: string, values: string[]) => [{ value: '', label }, ...values.map((value) => ({ value, label: value }))];

function World() {
  usePage('World rankings');
  const { users, boards } = useData<WorldFile>('world');
  const { countries, people } = useIndex();
  const { get, set, lens } = useFilters();
  const [region, language] = [get('region'), get('language')];
  const regionOf = useMemo(() => new Map(countries.map((c) => [c.slug, c.region])), [countries]);
  const ranked = useMemo(() => boards[lens.key].map((i) => users[i]), [boards, users, lens]);
  // Only offer regions that lead somewhere.
  const regions = useMemo(() => [...new Set(ranked.map((u) => regionOf.get(u.country!)!))].sort(), [ranked, regionOf]);
  const languages = useMemo(() => tally(ranked).map(([name]) => name), [ranked]);
  const shown = ranked.filter((u) => (!region || regionOf.get(u.country!) === region) && (!language || u.language === language));
  return (
    <main>
      <Header title="World rankings" facts={[['Developers ranked', num(people)], ['Countries', String(countries.length)]]} />
      <Ranking lens={lens} rank={(key) => set('by', key)} ranked={ranked} shown={shown} find="Find someone">
        <Picker label="Region" value={region} onChange={(value) => set('region', value)} options={any('Every region', region && !regions.includes(region) ? [...regions, region] : regions)} />
        <Picker label="Language" value={language} onChange={(value) => set('language', value)} options={any('Every language', languages)} />
      </Ranking>
    </main>
  );
}

function Local({ country }: { country: Country }) {
  usePage(country.name);
  const file = useData<CountryFile>(`countries/${country.slug}`);
  const { get, set, lens } = useFilters();
  const city = file.cities.find((c) => c.name === get('city'))?.name ?? '';
  const ranked = useMemo(() => rankBy(file.users.filter((u) => !city || livesIn(u.location, city)), lens), [file, lens, city]);
  return (
    <main>
      <Header title={country.name} country={country} facts={[['Developers', compact(file.developers)], ['Ranked', String(file.users.length)], ['Followers to get in', num(file.entryFollowers)]]} />
      <Ranking lens={lens} rank={(key) => set('by', key)} ranked={ranked} shown={ranked} find={`Find someone ${inside(country.name)}`} country={country.slug} moves={!city}>
        {file.cities.length > 0 && <Picker label="City" value={city} onChange={(value) => set('city', value)} options={[{ value: '', label: 'Every city' }, ...file.cities.map((c) => ({ value: c.name, label: c.name, note: String(c.count) }))]} />}
      </Ranking>
      <About country={country} file={file} />
    </main>
  );
}

function Header({ title, country, facts }: { title: string; country?: Country; facts: [label: string, value: string][] }) {
  const { countries } = useIndex();
  const { lens } = useFilters();
  const go = useNavigate();
  const root = useRef<HTMLElement>(null);
  const places = useMemo(() => [{ value: '', label: 'The world' }, ...[...countries].sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ value: c.slug, label: c.name, iso: c.iso }))], [countries]);
  useGSAP(() => { gsap.from('h1, .arrival dl > div', { yPercent: 40, autoAlpha: 0, duration: 0.6, ease: 'power4.out', stagger: 0.06 }); }, { scope: root });
  return (
    <section className="arrival" ref={root}>
      {country && <Crumbs trail={[['/rankings', 'World']]} here={country.name} />}
      <div className="where">
        <h1>{country && <span className="flag">{flag(country.iso)}</span>} {title}</h1>
        <Picker label="Country" text={country ? 'Change country' : 'Pick a country'} variant="outline" value={country?.slug ?? ''} onChange={(slug) => go((slug ? `/country/${slug}` : '/rankings') + (lens.key === 'score' ? '' : `?by=${lens.key}`))} options={places} />
      </div>
      <dl>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </section>
  );
}

type List = { lens: Lens; rank: (key: string) => void; ranked: User[]; shown: User[]; find: string; country?: string; moves?: boolean; children: ReactNode };

/** The tabs, the filters and the table. `ranked` sets everyone's place, `shown` is what the filters leave. */
function Ranking({ lens, rank, ranked, shown, find, country, moves = false, children }: List) {
  const [text, setText] = useKept('text', '');
  const [all, setAll] = useKept('all', false);
  const q = useDeferredValue(text.trim().toLowerCase());
  const places = useMemo(() => new Map(ranked.map((u, i) => [u.login, i + 1])), [ranked]);
  const list = q ? shown.filter((u) => u.login.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)) : shown;
  const to = (key: string) => rank(key === 'score' ? '' : key);
  const pane = useSwipe<HTMLDivElement>((step) => { const next = nextLens(lens.key, step); if (next) to(next); });
  return (
    <div className="page flush">
      <div className="toolbar"><LensTabs value={lens.key} onChange={to} /></div>
      <p className="lens-note">{LENS_NOTES[lens.key]}</p>
      <div className="filters">
        <Find value={text} onChange={setText} label={find} />
        <div className="pickers">{children}</div>
        <span role="status">{list.length < ranked.length && `${list.length} of ${ranked.length}`}</span>
      </div>
      <div ref={pane}>
        <RankTable users={all || q ? list : list.slice(0, 25)} lens={lens} country={country} places={places} moves={moves && lens.key === 'score'} />
        {!all && !q && list.length > 25 && <Button variant="secondary" onClick={() => setAll(true)}>Show all {list.length}</Button>}
      </div>
    </div>
  );
}

function About({ country, file }: { country: Country; file: CountryFile }) {
  const weekdays = useMemo(() => file.users.reduce((sum, u) => sum.map((n, i) => n + u.weekdays[i]), [0, 0, 0, 0, 0, 0, 0]), [file]);
  const languages = useMemo(() => tally(file.users).slice(0, 5), [file]);
  return (
    <section className="page flush about">
      <h2 className="part">How {country.name} codes</h2>
      <div className="facts">
        <div><h3>Busiest days</h3><Weekdays weekdays={weekdays} /></div>
        <div><h3>Top languages</h3><ol className="languages">{languages.map(([name, n]) => <li key={name} style={{ '--share': n / languages[0][1] } as CSSProperties}><b>{name}</b><span>{n}</span></li>)}</ol></div>
        <div className="clay-panel"><h3>With Claude</h3>{country.checked ? <><strong>{claudeUse(country)}</strong><p>{country.checked >= 30 ? `${country.withClaude} of the ${country.checked}` : 'That many of the'} top developers checked so far published at least one commit with Claude this year.</p></> : <p>Not checked yet. The next refresh picks this up.</p>}</div>
      </div>
    </section>
  );
}
