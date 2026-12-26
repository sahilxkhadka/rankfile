import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Departures } from '../components/Departures';
import { Face } from '../components/Face';
import { Meter } from '../components/Year';
import { DuelBars } from '../components/DuelBars';
import { Globe, startView, type View } from '../globe/Globe';
import { claudeUse, compact, flag, num, useData, useIndex, type Country, type User, type World } from '../lib/data';
import { claudeCommits, claudeShare } from '../lib/metrics';
import { wander } from '../lib/wander';

const ROUTE = ['nepal', 'japan', 'germany', 'nigeria', 'brazil', 'united-states'];

export function Home({ onSearch }: { onSearch: () => void }) {
  return <main><Flight onSearch={onSearch} /><BoardSection /><Cabin /><DuelSection /><Destinations /><Boarding onSearch={onSearch} /></main>;
}

/** The opening: a globe that flies from country to country as you scroll. */
function Flight({ onSearch }: { onSearch: () => void }) {
  const index = useIndex();
  const stops = useMemo(() => {
    const bySlug = new Map(index.countries.map((c) => [c.slug, c]));
    return ROUTE.flatMap((slug) => bySlug.get(slug) ?? []);
  }, [index]);
  const root = useRef<HTMLElement>(null);
  const view = useRef<View>(startView());
  const route = useRef<{ from: Country; to: Country; progress: number } | null>(null);
  const go = useNavigate();

  useGSAP(() => {
    const wide = matchMedia('(min-width: 861px)').matches;
    const rest = wide ? { zoom: 1.3, x: 0.33, y: -0.14 } : { zoom: 0.8, x: 0.16, y: -0.37 };
    const near = wide ? { zoom: 1.75, x: 0.2, y: -0.06 } : { zoom: 1.0, x: 0, y: 0.1 };
    Object.assign(view.current, startView(rest));
    if (!stops.length) return;
    const cards = gsap.utils.toArray<HTMLElement>('.stop', root.current);
    const pass = { t: 0 };
    const last = stops.length - 1;

    const steer = () => {
      // 0 to 1 is take-off. After that, each whole number is one country.
      const t = pass.t;
      if (t < 0.35) {
        Object.assign(view.current, { lat: 24, lng: 84, ...rest, focus: null, spin: 1 });
        route.current = null;
        return;
      }
      const at = Math.max(0, t - 1);
      const i = Math.min(Math.floor(at), last);
      const from = stops[i];
      const to = stops[Math.min(i + 1, last)];
      const leg = gsap.utils.clamp(0, 1, (at - i - 0.4) / 0.5); // rest at a stop, then fly
      const e = leg * leg * (3 - 2 * leg);
      const dLng = ((to.lng - from.lng + 540) % 360) - 180;
      Object.assign(view.current, {
        lat: from.lat + (to.lat - from.lat) * e, lng: from.lng + dLng * e, x: near.x, y: near.y,
        zoom: near.zoom - Math.sin(Math.PI * e) * 0.45, focus: e < 0.5 ? from.slug : to.slug, spin: 0,
      });
      route.current = i < last ? { from, to, progress: e } : null;
    };

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
      onUpdate: steer,
    });
    tl.to(pass, { t: stops.length + 0.5, duration: stops.length + 0.5 }, 0);
    tl.to('.opening', { yPercent: -30, autoAlpha: 0, duration: 0.4 }, 0.1);
    if (last > 0) tl.fromTo('.path', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 0.6);
    if (last > 0) tl.fromTo('.path i', { scaleX: 0 }, { scaleX: 1, duration: last }, 1.15);
    cards.forEach((card, i) => {
      tl.fromTo(card, { autoAlpha: 0, y: 90, rotateX: -24 }, { autoAlpha: 1, y: 0, rotateX: 0, duration: 0.25, ease: 'power2.out' }, i + 0.72);
      if (i < last) tl.to(card, { autoAlpha: 0, y: -90, rotateX: 18, duration: 0.2, ease: 'power2.in' }, i + 1.42);
    });
    gsap.from('.opening h1 span', { yPercent: 115, rotate: 3, duration: 1, ease: 'power4.out', stagger: 0.09 });
    gsap.from('.opening p, .opening .actions', { autoAlpha: 0, y: 24, duration: 0.8, delay: 0.5, ease: 'power3.out', stagger: 0.1 });
  }, { scope: root, dependencies: [stops] });

  return (
    <section className="flight" ref={root} style={{ height: `${(stops.length + 1.5) * 90}vh` }}>
      <div className="window">
        <Globe view={view} countries={index.countries} route={route} />
        <div className="opening">
          <h1 aria-label="Every commit comes from somewhere."><em><span>Every commit</span></em><em><span>comes from</span></em><em><span>somewhere.</span></em></h1>
          <p>{num(index.people)} GitHub developers in {index.countries.length} countries, ranked by how they work: steady days, reviews, momentum, and how much they build with Claude.</p>
          <div className="actions">
            <Magnetic><button className="button" onClick={onSearch}>Find your rank</button></Magnetic>
            <button className="button quiet" onClick={async () => go(await wander())}>Wander somewhere</button>
          </div>
        </div>
        {stops.map((c) => (
          <Link className="stop" to={`/country/${c.slug}`} key={c.slug}>
            <header><span className="flag">{flag(c.iso)}</span><h2>{c.name}</h2></header>
            <dl>
              <div><dt>Developers</dt><dd>{compact(c.developers)}</dd></div>
              <div><dt>Average score</dt><dd>{c.average}</dd></div>
              <div className="clay"><dt>With Claude</dt><dd>{claudeUse(c)}</dd></div>
            </dl>
            <footer><Face id={c.top.id} login={c.top.login} size={52} /><span><b>{c.top.login}</b>Number one, score {c.top.score}</span></footer>
          </Link>
        ))}
        {stops.length > 1 && <ol className="path" aria-hidden="true"><i />{stops.map((c) => <li key={c.slug}>{c.iso}</li>)}</ol>}
      </div>
    </section>
  );
}

function Magnetic({ children }: { children: React.ReactNode }) {
  const x = useSpring(0, { stiffness: 220, damping: 15 });
  const y = useSpring(0, { stiffness: 220, damping: 15 });
  return (
    <motion.span className="magnetic" style={{ x, y }}
      onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.28); y.set((e.clientY - r.top - r.height / 2) * 0.4); }}
      onPointerLeave={() => { x.set(0); y.set(0); }}>{children}</motion.span>
  );
}

function BoardSection() {
  const { users, boards } = useData<World>('world');
  return (
    <section className="band">
      <div className="lead"><h2>Now leading</h2><p>Seven ways to be first. Pick one and watch the board turn over.</p></div>
      <Departures users={users} boards={boards} />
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
    gsap.from('.fuselage', { xPercent: -14, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'center center', scrub: 0.8 } });
    gsap.from('.seat', { scale: 0, duration: 0.5, ease: 'back.out(2)', stagger: { grid: [6, 30], from: 'start', axis: 'x', amount: 0.9 }, scrollTrigger: { trigger: '.fuselage', start: 'top 82%' } });
    gsap.from('.seat.lit i', { scaleY: 0, duration: 0.6, ease: 'power3.out', stagger: { amount: 0.8, from: 'random' }, scrollTrigger: { trigger: '.fuselage', start: 'top 60%' } });
  }, { scope: root });

  return (
    <section className="band cabin" ref={root}>
      <div className="lead">
        <h2>Who's flying <br />with a co-pilot</h2>
        <p>{seen ? <>Each seat is one of the world's {seats.length} highest scores. <b>{lit} of the {seen}</b> checked so far shipped at least one public commit with Claude as co-author this year.</> : 'Claude co-author counts are still being collected.'}</p>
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
            {over ? <><Face id={over.id} login={over.login} size={30} /><b>{over.login}</b> {names.get(over.country!)}. {over.claude ? claudeCommits(over) ? claudeShare(over) === null ? 'Ships commits with Claude, count unclear.' : `${num(claudeCommits(over))} commit${claudeCommits(over) === 1 ? '' : 's'} with Claude, ${claudeShare(over)}% of their public commits.` : 'No public commits with Claude this year.' : 'Not checked yet.'}</> : 'Hover a seat to see who is in it. The fuller the seat, the larger the share written with Claude.'}
          </motion.p>
        </AnimatePresence>
      </div>
      {leaders.length > 0 && (
        <ol className="crew">
          {leaders.map((u) => (
            <li key={u.login}><Link to={`/dev/${u.country}/${u.login}`}>
              <Face id={u.id} login={u.login} size={64} /><b>{u.login}</b><span>{num(claudeCommits(u))} commits</span>
              <Meter value={(claudeShare(u) ?? 0) / 100} /><span>{claudeShare(u)}% of commits</span>
            </Link></li>
          ))}
        </ol>
      )}
      <p className="more"><Link to="/board?lens=claude">See the Claude board</Link>{checked > 0 && <span>Among everyone ranked, {num(withClaude)} of the {num(checked)} checked use Claude.</span>}</p>
    </section>
  );
}

function DuelSection() {
  const { users, boards } = useData<World>('world');
  const [a, b] = boards.score.slice(0, 2).map((i) => users[i]);
  if (!b) return null;
  return (
    <section className="band duel-teaser">
      <div className="lead"><h2>Settle it</h2><p>Put any two developers side by side. These two hold first and second place right now.</p></div>
      <DuelBars a={a} b={b} />
      <p className="more"><Link to={`/duel?a=${a.country}/${a.login}&b=${b.country}/${b.login}`}>Set up your own duel</Link></p>
    </section>
  );
}

function Destinations() {
  const { countries } = useIndex();
  const top = useMemo(() => [...countries].sort((a, b) => b.developers - a.developers).slice(0, 9), [countries]);
  const [over, setOver] = useState<Country | null>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 320, damping: 30 });
  const y = useSpring(useMotionValue(0), { stiffness: 320, damping: 30 });
  const tilt = useTransform(() => gsap.utils.clamp(-12, 12, x.getVelocity() / 120));
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.utils.toArray<HTMLElement>('.places li').forEach((li, i) => {
      gsap.from(li, { xPercent: i % 2 ? 8 : -8, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: li, start: 'top 98%', end: 'top 72%', scrub: 0.5 } });
    });
  }, { scope: root });
  return (
    <section className="band destinations" ref={root} onPointerMove={(e) => { x.set(e.clientX); y.set(e.clientY); }}>
      <div className="lead"><h2>Where to next</h2><p>The biggest developer communities, by people who name the country on their profile.</p></div>
      <ul className="places" onPointerLeave={() => setOver(null)}>
        {top.map((c) => (
          <li key={c.slug}><Link to={`/country/${c.slug}`} onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(c)}><b>{c.name}</b><span>{compact(c.developers)}</span></Link></li>
        ))}
      </ul>
      <AnimatePresence>
        {over && (
          <motion.div className="follow" style={{ left: x, top: y, rotate: tilt }} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} aria-hidden="true">
            <span className="flag">{flag(over.iso)}</span><Face key={over.slug} id={over.top.id} login={over.top.login} size={72} /><b>{over.top.login}</b><span>leads with {over.top.score}</span>
          </motion.div>
        )}
      </AnimatePresence>
      <p className="more"><Link to="/countries">All {countries.length} countries</Link></p>
    </section>
  );
}

function Boarding({ onSearch }: { onSearch: () => void }) {
  return (
    <section className="boarding">
      <h2>Your passport <br />is ready.</h2>
      <p>If you're ranked, you have a passport: your year, your stamps, and a badge for your README.</p>
      <Magnetic><button className="button" onClick={onSearch}>Look yourself up</button></Magnetic>
    </section>
  );
}
