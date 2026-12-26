import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react';
import { Fragment, useRef, type ReactNode } from 'react';
import { flag, inside, num, type Country, type User } from '../lib/data';
import { ribbon, rosette } from '../lib/guilloche';
import { stamps } from '../lib/metrics';
import { Face } from './Face';

const INK = '#0f1c24';
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A canvas that fills its parent and redraws, sharp, whenever that parent changes size. */
function useCanvas(paint: (g: CanvasRenderingContext2D, width: number, height: number) => void) {
  const ref = useRef<HTMLCanvasElement>(null);
  const latest = useRef(paint);
  latest.current = paint;
  const draw = () => {
    const canvas = ref.current;
    if (!canvas) return;
    const { clientWidth: width, clientHeight: height } = canvas;
    const scale = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) { canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale); }
    const g = canvas.getContext('2d')!;
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.clearRect(0, 0, width, height);
    latest.current(g, width, height);
  };
  useGSAP(() => {
    const watcher = new ResizeObserver(draw);
    watcher.observe(ref.current!);
    return () => watcher.disconnect();
  });
  return [ref, draw] as const;
}

/** The year as a banknote rosette. It weaves itself when the passport opens and shimmers as the page scrolls. */
function Rosette({ weeks, children }: { weeks: number[]; children: ReactNode }) {
  const state = useRef({ grow: 0, turn: -3, drift: 0 });
  const [ref, draw] = useCanvas((g, width, height) => {
    const { grow, turn, drift } = state.current;
    const outer = Math.min(width, height) / 2 - 4;
    g.translate(width / 2, height / 2);
    g.strokeStyle = INK;
    g.lineWidth = 0.75;
    g.globalAlpha = 0.72;
    rosette(g, weeks, { inner: outer * 0.43, outer, phase: turn + drift, grow });
  });
  useGSAP(() => {
    if (still()) { state.current.grow = 1; draw(); return; }
    gsap.to(state.current, { grow: 1, turn: 0, duration: 2, delay: 0.5, ease: 'power3.out', onUpdate: draw });
    gsap.to(state.current, { drift: 5, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: 0.6 } });
  });
  return <figure className="rosette"><canvas ref={ref} aria-hidden="true" /><figcaption>{children}</figcaption></figure>;
}

/** The faint woven print behind the details. */
function Print({ weeks }: { weeks: number[] }) {
  const [ref] = useCanvas((g, width, height) => {
    g.lineWidth = 0.8;
    g.strokeStyle = '#ffc61a';
    g.globalAlpha = 0.5;
    ribbon(g, weeks, { width, middle: height * 0.3, depth: height * 0.24 });
    g.strokeStyle = '#d4603a';
    g.globalAlpha = 0.16;
    ribbon(g, [...weeks].reverse(), { width, middle: height * 0.72, depth: height * 0.18, turns: 7 });
  });
  return <canvas className="print" ref={ref} aria-hidden="true" />;
}

const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, '<').replace(/^<+|<+$/g, '');
/** The two lines a border scanner reads: family name first, then the numbers. */
function machineLines(u: User, country: Country, rank: number) {
  const names = (/^[A-Z0-9<]{3,}$/.test(plain(u.name)) ? plain(u.name) : plain(u.login)).split('<');
  const last = names.length > 1 ? `${names.pop()}<<` : '';
  return [`P<${country.iso}<${last}${names.join('<')}`, `${u.id}<${country.iso}${u.since}<${rank}<${u.score}<${u.contributions}`].map((line) => line.padEnd(36, '<').slice(0, 36));
}

export function Passport({ user: u, rank, country }: { user: User; rank: number; country: Country }) {
  const root = useRef<HTMLDivElement>(null);
  const [rx, ry] = [useSpring(0, { stiffness: 160, damping: 22 }), useSpring(0, { stiffness: 160, damping: 22 })];
  const [x, y] = [useMotionValue(30), useMotionValue(0)];
  const shine = useMotionTemplate`radial-gradient(420px circle at ${x}% ${y}%, rgb(255 255 255 / 0.42), transparent 70%)`;
  const marks = stamps(u);
  const fields: [string, ReactNode][] = [
    ['In the world', u.world ? `#${num(u.world)}` : null],
    ['Overall score', <>{num(u.score)}<small> of 1,000</small></>],
    ['Based in', u.location],
    ['Works at', u.company],
    ['On GitHub since', u.since],
    ['Mostly writes', u.language],
    ['Stars', num(u.stars)],
    ['Known for', u.topRepo && <a href={`https://github.com/${u.login}/${u.topRepo.name}`}>{u.topRepo.name.split(/(?<=_)/).map((part, i) => <Fragment key={i}>{part}<wbr /></Fragment>)}</a>],
  ];

  useGSAP(() => {
    if (still()) return;
    const tall = matchMedia('(max-width: 860px)').matches;
    gsap.from(root.current, { y: 70, autoAlpha: 0, duration: 0.8, ease: 'power3.out' });
    // The second page swings open from the spine.
    gsap.from('.visa', { [tall ? 'rotateX' : 'rotateY']: tall ? 96 : -96, duration: 1.15, delay: 0.15, ease: 'power3.out' });
    gsap.from('.bio > :not(.print)', { y: 22, autoAlpha: 0, duration: 0.6, delay: 0.35, ease: 'power3.out', stagger: 0.07 });
  }, { scope: root });

  return (
    <div className="booklet-room" ref={root}>
      <motion.article className="booklet" style={{ rotateX: rx, rotateY: ry }}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          const box = e.currentTarget.getBoundingClientRect();
          const [across, down] = [(e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height];
          ry.set((across - 0.5) * 5); rx.set((0.5 - down) * 5); x.set(across * 100); y.set(down * 100);
        }}
        onPointerLeave={() => { rx.set(0); ry.set(0); }}>
        <div className="leaf bio">
          <Print weeks={u.weeks} />
          <p className="issued"><span><span className="flag">{flag(country.iso)}</span> {country.name}</span><span>No. {u.id}</span></p>
          <div className="holder">
            <span className="photo"><Face id={u.id} login={u.login} size={200} /></span>
            <div>
              <h1 className={u.name.length > 20 ? 'long' : ''}>{u.name}</h1>
              <a href={`https://github.com/${u.login}`}>@{u.login}</a>
              <p className="place"><b>#{rank}</b><span>{inside(country.name)}</span></p>
            </div>
          </div>
          <dl className="fields">{fields.filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <p className="mrz" aria-hidden="true">{machineLines(u, country, rank).map((line) => <span key={line}>{line}</span>)}</p>
        </div>
        <div className="leaf visa">
          <Rosette weeks={u.weeks}>
            <b>{num(u.contributions)}</b>
            <span>public contributions this year{u.private > 0 && <>, and {num(u.private)} private</>}</span>
          </Rosette>
          {marks.length > 0 && (
            <ul className="stamps" aria-label="Stamps">
              {marks.slice(0, 6).map((s, i) => (
                <motion.li key={s.key} className={s.key === 'claude' ? 'clay' : ''} initial={{ scale: 2.4, opacity: 0, rotate: 0 }} animate={{ scale: 1, opacity: 1, rotate: [-9, 7, 6, -7, 5, -5][i] }} transition={{ delay: 1.2 + i * 0.16, type: 'spring', stiffness: 420, damping: 22 }}><b>{s.title}</b><span>{s.note}</span></motion.li>
              ))}
            </ul>
          )}
        </div>
        <motion.i className="shine" style={{ background: shine }} aria-hidden="true" />
      </motion.article>
    </div>
  );
}
