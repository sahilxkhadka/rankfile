import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { SearchIcon } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { CountryCard } from '../components/CountryCard';
import { DuelBars } from '../components/DuelBars';
import { Face } from '../components/Face';
import { Leaders } from '../components/Leaders';
import { Podium } from '../components/Podium';
import { Meter } from '../components/Year';
import { flag, num, useData, useIndex, type Country, type User, type World } from '../lib/data';
import { homeCountry } from '../lib/home';
import { claudeCommits, claudeShare } from '../lib/metrics';
import { usePage } from '../lib/page';
import { wander } from '../lib/wander';

export function Home({ onSearch }: { onSearch: () => void }) {
  usePage('');
  const { countries } = useIndex();
  const home = useMemo(() => homeCountry(countries), [countries]);
  const biggest = useMemo(() => [...countries].sort((a, b) => b.developers - a.developers), [countries]);
  return (
    <main>
      <Start onSearch={onSearch} home={home} biggest={biggest} />
      <Places biggest={biggest} home={home} />
      <Cabin />
      <Versus />
      <section className="join">
        <h2>Not on the list?</h2>
        <p>Rankings start from each country's most-followed developers. If that leaves you out, add yourself. You don't need a following.</p>
        <Link className={buttonVariants()} to="/how#join">See how to join</Link>
      </section>
    </main>
  );
}

/** Search, a way into the visitor's own country, and the leaders, all within the first screen or so. */
function Start({ onSearch, home, biggest }: { onSearch: () => void; home?: Country; biggest: Country[] }) {
  const { people, countries } = useIndex();
  const root = useRef<HTMLElement>(null);
  const go = useNavigate();
  const { users, boards } = useData<World>('world');
  const three = home ? home.top.map((u) => ({ ...u, country: home.slug })) : boards.score.slice(0, 3).map((i) => users[i]);
  const quick = [...(home ? [home] : []), ...biggest.filter((c) => c !== home)].slice(0, 6);

  useGSAP(() => {
    gsap.from('.stage h1 span', { yPercent: 115, rotate: 3, duration: 0.9, ease: 'power4.out', stagger: 0.09 });
    gsap.from('.search-row', { clipPath: 'inset(0% 70% 0% 0% round 18px)', autoAlpha: 0, duration: 0.8, delay: 0.3, ease: 'power4.out', clearProps: 'clipPath' });
    gsap.from('.podium li', { yPercent: 110, duration: 0.9, delay: 0.5, ease: 'back.out(1.2)', stagger: { each: 0.12, from: 'end' } });
    gsap.from('.quick > *', { autoAlpha: 0, y: 18, duration: 0.5, delay: 0.55, ease: 'power3.out', stagger: 0.05 });
    gsap.from('.departures', { y: 120, duration: 1, delay: 0.25, ease: 'power4.out' });
    // The yellow stage lifts away like a page as the board takes over.
    gsap.to('.stage', { borderBottomLeftRadius: 90, borderBottomRightRadius: 90, scaleX: 0.94, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'center top', scrub: 0.4 } });
  }, { scope: root });

  return (
    <section className="start" ref={root}>
      <div className="stage">
        <h1 aria-label="Where do you rank on GitHub?"><em><span>Where do you</span></em><em><span>rank on GitHub?</span></em></h1>
        <p>{num(people)} developers in {countries.length} countries. Search for anyone, or start with a country.</p>
        <div className="search-row"><button className="finder" onClick={onSearch}><SearchIcon /><span>Username or country</span><b>Search</b></button></div>
        <div className="quick">
          {quick.map((c) => <Link key={c.slug} to={`/country/${c.slug}`} className={c === home ? 'mine' : ''}><span className="flag">{flag(c.iso)}</span> {c.name}</Link>)}
          <Link to="/countries">All {countries.length} countries</Link>
          <button onClick={async () => go(await wander())}>Surprise me</button>
        </div>
        <div className="winners"><p>Top three in {home?.name ?? 'the world'}</p><Podium three={three} label={`Top three in ${home?.name ?? 'the world'}`} /></div>
      </div>
      <div className="board"><h2 className="sr">Top ten</h2><Leaders home={home} /></div>
    </section>
  );
}

function Places({ biggest, home }: { biggest: Country[]; home?: Country }) {
  const root = useRef<HTMLElement>(null);
  const shown = [...(home ? [home] : []), ...biggest.filter((c) => c !== home)].slice(0, 12);
  useGSAP(() => {
    gsap.from('.cards li', { y: 70, autoAlpha: 0, rotate: (i) => (i % 2 ? 2 : -2), duration: 0.7, ease: 'power3.out', stagger: 0.05, scrollTrigger: { trigger: '.cards', start: 'top 88%' } });
  }, { scope: root });
  return (
    <section className="band" ref={root}>
      <div className="lead"><h2>Browse by country</h2><Link className={buttonVariants({ variant: 'secondary' })} to="/countries">See all {biggest.length}</Link></div>
      <ul className="cards dozen">{shown.map((c) => <li key={c.slug}><CountryCard country={c} /></li>)}</ul>
    </section>
  );
}

/** The 180 highest scores as seats on a plane. The lit ones fly with Claude. */
function Cabin() {
  const { users, boards } = useData<World>('world');
  const { countries, checked, withClaude } = useIndex();
  const seats = boards.score.slice(0, 180).map((i) => users[i]);
  const lit = seats.filter((u) => claudeCommits(u)).length;
  const seen = seats.filter((u) => u.claude).length;
  const leaders = boards.claude.slice(0, 5).map((i) => users[i]);
  const [over, setOver] = useState<User | null>(null);
  const root = useRef<HTMLElement>(null);
  const names = useMemo(() => new Map(countries.map((c) => [c.slug, c.name])), [countries]);

  useGSAP(() => {
    if (matchMedia('(min-width: 761px)').matches) gsap.from('.fuselage', { xPercent: -14, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'center center', scrub: 0.8 } });
    gsap.from('.seat', { scale: 0, duration: 0.5, ease: 'back.out(2)', stagger: { grid: [6, 30], from: 'start', axis: 'x', amount: 0.9 }, scrollTrigger: { trigger: '.fuselage', start: 'top 82%' } });
    gsap.from('.seat.lit i', { scaleY: 0, duration: 0.6, ease: 'power3.out', stagger: { amount: 0.8, from: 'random' }, scrollTrigger: { trigger: '.fuselage', start: 'top 60%' } });
  }, { scope: root });

  return (
    <section className="band cabin" ref={root}>
      <div className="lead">
        <h2>Who codes with Claude?</h2>
        <p>{seen ? <>Each seat is one of the world's top {seats.length} developers. <b>{lit} of the {seen}</b> checked so far published at least one commit with Claude as co-author this year.</> : 'Claude co-author counts are still being collected.'}</p>
      </div>
      <div className="fuselage" aria-hidden="true" onPointerLeave={() => setOver(null)}>
        <div className="seats">
          {seats.map((u) => (
            <Link key={u.login} tabIndex={-1} to={`/dev/${u.country}/${u.login}`} className={`seat${claudeCommits(u) ? ' lit' : ''}`} onPointerEnter={() => setOver(u)}>
              <i style={{ height: `${claudeCommits(u) ? 25 + (claudeShare(u) ?? 0) * 0.75 : 0}%` }} />
            </Link>
          ))}
        </div>
      </div>
      <div className="manifest" aria-hidden="true">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p key={over?.login ?? 'none'} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={{ duration: 0.18 }}>
            {over ? <><Face id={over.id} login={over.login} size={30} /><b>{over.login}</b> {names.get(over.country!)}. {over.claude ? claudeCommits(over) ? claudeShare(over) === null ? 'Ships commits with Claude, count unclear.' : `${num(claudeCommits(over))} commit${claudeCommits(over) === 1 ? '' : 's'} with Claude, ${claudeShare(over)}% of their public commits.` : 'No public commits with Claude this year.' : 'Not checked yet.'}</> : 'The fuller the seat, the larger the share written with Claude. Pick one to see who it is.'}
          </motion.p>
        </AnimatePresence>
      </div>
      {leaders.length > 0 && (
        <ol className="crew">
          {leaders.map((u) => (
            <li key={u.login}><Link to={`/dev/${u.country}/${u.login}`}>
              <Face id={u.id} login={u.login} size={56} /><b>{u.login}</b><span>{num(claudeCommits(u))} commits</span>
              <Meter value={(claudeShare(u) ?? 0) / 100} /><span>{claudeShare(u)}% of commits</span>
            </Link></li>
          ))}
        </ol>
      )}
      <p className="more"><Link className={buttonVariants({ variant: 'secondary' })} to="/rankings?by=claude">See the Claude ranking</Link>{checked > 0 && <span>{num(withClaude)} of the {num(checked)} people checked so far use Claude.</span>}</p>
    </section>
  );
}

function Versus() {
  const { users, boards } = useData<World>('world');
  const [a, b] = boards.score.slice(0, 2).map((i) => users[i]);
  if (!b) return null;
  return (
    <section className="band">
      <div className="lead"><h2>Compare two developers</h2><Link className={buttonVariants({ variant: 'secondary' })} to="/compare">Pick your own two</Link></div>
      <DuelBars a={a} b={b} />
    </section>
  );
}
