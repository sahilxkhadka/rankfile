import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { useDeferredValue, useMemo, useRef } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { Crumbs } from '../components/Crumbs';
import { Find } from '../components/Find';
import { LensTabs, nextLens } from '../components/LensTabs';
import { Picker } from '../components/Picker';
import { Podium } from '../components/Podium';
import { RankTable } from '../components/RankTable';
import { Weekdays } from '../components/Year';
import { claudeUse, compact, flag, num, useCountry, useData, useIndex, type Country, type CountryFile } from '../lib/data';
import { LENS_NOTES, lensOf, livesIn, rankBy } from '../lib/metrics';
import { useKept, usePage } from '../lib/page';
import { useSwipe } from '../lib/swipe';

export default function CountryPage() {
  const country = useCountry(useParams().slug);
  if (!country) return <main className="page notice"><h1>No rankings here yet</h1><p>This country isn't covered. <Link to="/countries">See the ones that are</Link>.</p></main>;
  return <Ranked key={country.slug} country={country} />;
}

function Ranked({ country }: { country: Country }) {
  usePage(country.name);
  const file = useData<CountryFile>(`countries/${country.slug}`);
  const [params, setParams] = useSearchParams();
  const lens = lensOf(params.get('by'));
  const city = file.cities.find((c) => c.name === params.get('city'))?.name ?? '';
  const [text, setText] = useKept('text', '');
  const q = useDeferredValue(text.trim().toLowerCase());
  const [all, setAll] = useKept('all', false);
  const set = (key: string, value: string) => setParams((p) => { if (value) p.set(key, value); else p.delete(key); return p; }, { replace: true, preventScrollReset: true });

  const ranked = useMemo(() => rankBy(file.users.filter((u) => !city || livesIn(u.location, city)), lens), [file, lens, city]);
  const places = useMemo(() => new Map(ranked.map((u, i) => [u.login, i + 1])), [ranked]);
  const list = q ? ranked.filter((u) => u.login.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)) : ranked;
  const shown = all || q ? list : list.slice(0, 25);
  const rank = (key: string) => set('by', key === 'score' ? '' : key);
  const pane = useSwipe<HTMLDivElement>((step) => { const next = nextLens(lens.key, step); if (next) rank(next); });

  return (
    <main>
      <Header country={country} file={file} />
      <div className="page flush">
        <div className="toolbar"><LensTabs value={lens.key} onChange={rank} /></div>
        <p className="lens-note">{LENS_NOTES[lens.key]} Updated {new Date(file.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.</p>
        <div className="filters">
          <Find value={text} onChange={setText} label={`Find someone in ${country.name}`} />
          {file.cities.length > 0 && <Picker label="City" value={city} onChange={(value) => set('city', value)} options={[{ value: '', label: 'Every city' }, ...file.cities.map((c) => ({ value: c.name, label: c.name, note: String(c.count) }))]} />}
        </div>
        <div ref={pane}>
          <RankTable users={shown} lens={lens} country={country.slug} places={places} moves={!city && lens.key === 'score'} />
          {shown.length < list.length && <Button variant="secondary" onClick={() => setAll(true)}>Show all {list.length}</Button>}
        </div>
        <About country={country} file={file} />
      </div>
    </main>
  );
}

function Header({ country, file }: { country: Country; file: CountryFile }) {
  const { countries } = useIndex();
  const go = useNavigate();
  const root = useRef<HTMLElement>(null);
  const names = useMemo(() => [...countries].sort((a, b) => a.name.localeCompare(b.name)), [countries]);
  useGSAP(() => {
    gsap.from('.podium a', { yPercent: 60, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.5)', stagger: { each: 0.1, from: 'end' } });
    gsap.from('h1', { yPercent: 40, autoAlpha: 0, duration: 0.7, ease: 'power4.out' });
    gsap.to('.podium', { yPercent: 22, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.4 } });
  }, { scope: root });
  return (
    <section className="arrival" ref={root}>
      <div>
        <Crumbs trail={[['/', 'Home'], ['/countries', 'Countries']]} here={country.name} />
        <h1><span className="flag">{flag(country.iso)}</span> {country.name}</h1>
        <dl>
          <div><dt>Developers</dt><dd>{compact(file.developers)}</dd></div>
          <div><dt>Ranked</dt><dd>{file.users.length}</dd></div>
          <div><dt>Followers to get in</dt><dd>{num(file.entryFollowers)}</dd></div>
        </dl>
        <Picker label="Switch country" variant="outline" value={country.slug} onChange={(slug) => go(`/country/${slug}`)} options={names.map((c) => ({ value: c.slug, label: c.name, iso: c.iso }))} className="w-64 max-[560px]:w-full" />
      </div>
      <Podium three={country.top.map((u) => ({ ...u, country: country.slug }))} label="Top three" />
    </section>
  );
}

function About({ country, file }: { country: Country; file: CountryFile }) {
  const { countries } = useIndex();
  const weekdays = useMemo(() => file.users.reduce((sum, u) => sum.map((n, i) => n + u.weekdays[i]), [0, 0, 0, 0, 0, 0, 0]), [file]);
  const languages = useMemo(() => {
    const count = new Map<string, number>();
    for (const u of file.users) if (u.language) count.set(u.language, (count.get(u.language) ?? 0) + 1);
    return [...count].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [file]);
  const order = [...countries].sort((a, b) => b.developers - a.developers);
  const at = order.findIndex((c) => c.slug === country.slug);
  const [before, after] = [order.at(at - 1)!, order[(at + 1) % order.length]];
  return (
    <>
      <h2 className="part">About {country.name}</h2>
      <section className="facts">
        <div><h3>Busiest days</h3><Weekdays weekdays={weekdays} /></div>
        <div><h3>Top languages</h3><ol className="languages">{languages.map(([name, n]) => <li key={name} style={{ '--share': n / languages[0][1] } as React.CSSProperties}><b>{name}</b><span>{n}</span></li>)}</ol></div>
        <div className="clay-panel"><h3>With Claude</h3>{country.checked ? <><strong>{claudeUse(country)}</strong><p>{country.checked >= 30 ? `${country.withClaude} of the ${country.checked}` : 'That many of the'} top developers checked so far published at least one commit with Claude this year.</p></> : <p>Not checked yet. The next refresh picks this up.</p>}</div>
      </section>
      <nav className="turn" aria-label="More countries">
        <Link to={`/country/${before.slug}`}><span>Previous country</span><b>{flag(before.iso)} {before.name}</b></Link>
        <Link to={`/country/${after.slug}`}><span>Next country</span><b>{flag(after.iso)} {after.name}</b></Link>
      </nav>
    </>
  );
}
