import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { AnimatePresence, motion } from 'motion/react';
import { Suspense, lazy, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { SearchIcon } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Face } from '../components/Face';
import { Leaders } from '../components/Leaders';
import { flag, num, useData, useIndex, type User, type World } from '../lib/data';
import { homeCountry } from '../lib/home';
import { useMedia } from '../lib/media';
import { claudeCommits, claudeShare } from '../lib/metrics';
import { usePage } from '../lib/page';
import { wander } from '../lib/wander';

// The list of countries can arrive a moment after the first screen.
const Picker = lazy(() => import('../components/Picker').then((m) => ({ default: m.Picker })));

export function Home({ onSearch }: { onSearch: () => void }) {
  usePage('');
  return (
    <main>
      <Start onSearch={onSearch} />
      <Cabin />
    </main>
  );
}

/** Search, a way into any country, and the leaders. */
function Start({ onSearch }: { onSearch: () => void }) {
  const { people, countries } = useIndex();
  const home = useMemo(() => homeCountry(countries), [countries]);
  const root = useRef<HTMLElement>(null);
  const go = useNavigate();
  const quick = useMemo(() => countries.filter((c) => c !== home).sort((a, b) => b.developers - a.developers).slice(0, 4), [countries, home]);
  const all = useMemo(() => [...countries].sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ value: c.slug, label: c.name, iso: c.iso })), [countries]);

  useGSAP(() => {
    gsap.from('.stage h1 span', { yPercent: 115, rotate: 3, duration: 0.9, ease: 'power4.out', stagger: 0.09 });
    gsap.from('.search-row', { clipPath: 'inset(0% 70% 0% 0% round 18px)', autoAlpha: 0, duration: 0.8, delay: 0.3, ease: 'power4.out', clearProps: 'clipPath' });
    gsap.from('.quick > *', { autoAlpha: 0, y: 18, duration: 0.5, delay: 0.55, ease: 'power3.out', stagger: 0.05, clearProps: 'all' });
    gsap.from('.departures', { y: 90, autoAlpha: 0, duration: 0.9, delay: 0.2, ease: 'power4.out' });
    // The yellow stage lifts away like a page as the cabin comes in.
    if (matchMedia('(min-width: 1181px)').matches) gsap.to(root.current, { borderBottomLeftRadius: 90, borderBottomRightRadius: 90, scaleX: 0.95, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.4 } });
  }, { scope: root });

  return (
    <section className="stage" ref={root}>
      <div className="pitch">
        <h1 aria-label="Where do you rank on GitHub?"><em><span>Where do you</span></em><em><span>rank on GitHub?</span></em></h1>
        <p>{num(people)} developers in {countries.length} countries. Search for anyone, or start with a country.</p>
        <div className="search-row"><button className="finder" onClick={onSearch}><SearchIcon /><span>Username or country</span><b>Search</b></button></div>
        <div className="quick">
          {home && <Link to={`/country/${home.slug}`} className="mine"><span className="flag">{flag(home.iso)}</span> {home.name}</Link>}
          <Suspense fallback={<button>All {countries.length} countries</button>}>
            <Picker label="Country" text={`All ${countries.length} countries`} variant="outline" className="rounded-full" value="" onChange={(slug) => go(`/country/${slug}`)} options={all} />
          </Suspense>
          {quick.map((c) => <Link key={c.slug} to={`/country/${c.slug}`}><span className="flag">{flag(c.iso)}</span> {c.name}</Link>)}
          <button onClick={async () => go(await wander())}>Surprise me</button>
        </div>
      </div>
      <h2 className="sr">Top ten</h2>
      <Leaders home={home} />
    </section>
  );
}

/** The highest scores as seats on a plane, six to a row. The filled ones fly with Claude. */
function Cabin() {
  const { users, boards } = useData<World>('world');
  // On a phone a third of the plane fills the width, with seats big enough to tap.
  const small = useMedia('(max-width: 760px)');
  const seats = useMemo(() => boards.score.slice(0, small ? 60 : 180).map((i) => users[i]), [boards, users, small]);
  const lit = seats.filter((u) => claudeCommits(u)).length;
  const seen = seats.filter((u) => u.claude).length;
  const [over, setOver] = useState<User | null>(null);
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (!small) gsap.from('.fuselage', { xPercent: -14, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'center center', scrub: 0.8 } });
    gsap.from('.seat', { scale: 0, duration: 0.5, ease: 'back.out(2)', stagger: { grid: [6, seats.length / 6], from: 'start', axis: 'x', amount: 0.7 }, scrollTrigger: { trigger: '.fuselage', start: 'top 85%' } });
    gsap.from('.seat.lit i', { scaleY: 0, duration: 0.6, ease: 'power3.out', stagger: { amount: 0.8, from: 'random' }, scrollTrigger: { trigger: '.fuselage', start: 'top 65%' } });
  }, { scope: root, dependencies: [small], revertOnUpdate: true });

  return (
    <section className="band cabin" ref={root}>
      <div className="lead">
        <h2>Who codes with Claude?</h2>
        <p>{seen ? <>Each seat is one of the world's top {seats.length} developers. <b>{lit} of the {seen}</b> checked so far published a commit with Claude this year.</> : 'Claude co-author counts are still being collected.'}</p>
      </div>
      <div className="fuselage" aria-hidden="true" onPointerLeave={(e) => e.pointerType === 'mouse' && setOver(null)}>
        <div className="seats">
          {seats.map((u) => (
            <Link key={u.login} tabIndex={-1} to={`/dev/${u.country}/${u.login}`} className={`seat${claudeCommits(u) ? ' lit' : ''}${over === u ? ' on' : ''}`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(u)}
              // A finger can't hover, so the first tap names the person and the second opens them.
              onClick={(e) => { if (over !== u) { e.preventDefault(); setOver(u); } }}>
              <i style={{ height: `${claudeCommits(u) ? 25 + (claudeShare(u) ?? 0) * 0.75 : 0}%` }} />
            </Link>
          ))}
        </div>
      </div>
      <div className="manifest">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p key={over?.login ?? 'none'} aria-hidden="true" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={{ duration: 0.18 }}>
            {over ? <Link tabIndex={-1} to={`/dev/${over.country}/${over.login}`}><Face id={over.id} login={over.login} size={40} /><span><b>{over.login}</b>{withClaude(over)}</span></Link> : 'Fuller seats have more commits written with Claude. Pick one to see who it is.'}
          </motion.p>
        </AnimatePresence>
        <Link className={buttonVariants({ variant: 'secondary' })} to="/rankings?by=claude">See the Claude ranking</Link>
      </div>
    </section>
  );
}

function withClaude(u: User) {
  if (!u.claude) return 'Not checked yet';
  const n = claudeCommits(u);
  if (!n) return 'No public commits with Claude this year';
  return claudeShare(u) === null ? 'Uses Claude, count unclear' : `${num(n)} commit${n === 1 ? '' : 's'} with Claude, ${claudeShare(u)}% of the total`;
}
