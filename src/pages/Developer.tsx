import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ArrowDownIcon, ArrowLeftRightIcon, ArrowUpIcon, CopyIcon, DownloadIcon, PlaneIcon, Share2Icon } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { Crumbs } from '../components/Crumbs';
import { Face } from '../components/Face';
import { Passport } from '../components/Passport';
import { Skyline, Weekdays, weekName, weekStarts } from '../components/Year';
import { canShare, drawCard, save } from '../lib/card';
import { inside, num, useCountry, useData, type Country, type CountryFile, type User } from '../lib/data';
import { usePage } from '../lib/page';
import { cn } from '../lib/utils';
import { LENSES, SCORE_PARTS, claudeCommits, claudeShare, rankBy, show, stamps, streakDays } from '../lib/metrics';

export default function Developer() {
  const { country: slug, login } = useParams();
  const country = useCountry(slug);
  if (!country) return <Missing login={login!} />;
  return <Found key={login} country={country} login={login!} />;
}

const Missing = ({ login }: { login: string }) => (
  <main className="page notice"><h1>{login} isn't ranked</h1><p>Rankings start from each country's most-followed developers, and the list changes with every refresh. Is this you? <Link to="/how#join">Ask to be added</Link>.</p></main>
);

function Found({ country, login }: { country: Country; login: string }) {
  const { users, updatedAt } = useData<CountryFile>(`countries/${country.slug}`);
  const at = users.findIndex((u) => u.login.toLowerCase() === login.toLowerCase());
  if (at < 0) return <Missing login={login} />;
  return <Open user={users[at]} rank={at + 1} country={country} users={users} updatedAt={updatedAt} />;
}

function Open({ user: u, rank, country, users, updatedAt }: { user: User; rank: number; country: Country; users: User[]; updatedAt: string }) {
  usePage(u.login);
  const marks = stamps(u);
  const [drawing, setDrawing] = useState(false);
  const shares = canShare();
  const base = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}`;
  const badge = `[![Wander GitRank](${base}badge/${country.slug}/${u.login}.svg)](${base}#/dev/${country.slug}/${u.login})`;
  const copy = async (text: string, done: string) => { try { await navigator.clipboard.writeText(text); toast(done); } catch { toast("Your browser blocked copying."); } };
  const send = async (file: File, again = false) => {
    try {
      await navigator.share({ files: [file], text: `${u.name} is #${rank} ${inside(country.name)} on Wander GitRank`, url: `${base}#/dev/${country.slug}/${u.login}` });
    } catch (error) {
      // Drawing can outlast the tap that phones ask for, so offer a second one.
      if ((error as Error).name === 'NotAllowedError' && !again) toast('Your card is ready.', { action: { label: 'Share', onClick: () => void send(file, true) } });
      else if ((error as Error).name !== 'AbortError') save(file);
    }
  };
  const card = async () => {
    setDrawing(true);
    try { const file = await drawCard(u, rank, country, marks); if (shares) await send(file); else save(file); }
    catch { toast("The picture couldn't be made in this browser."); }
    finally { setDrawing(false); }
  };

  return (
    <main className="profile">
      <section className="desk">
        <Crumbs trail={[['/rankings', 'World'], [`/country/${country.slug}`, country.name]]} here={u.login} />
        <Passport user={u} rank={rank} country={country} />
        <div className="actions">
          <Button onClick={card} disabled={drawing}>{shares ? <Share2Icon /> : <DownloadIcon />}{shares ? 'Share passport' : 'Download passport'}</Button>
          <Link className={cn(buttonVariants({ variant: 'outline' }), 'justify-center')} to={`/compare?a=${country.slug}/${u.login}`}><ArrowLeftRightIcon />Compare</Link>
          <Button variant="outline" className="justify-center" onClick={() => copy(badge, 'Badge copied. Paste it in your README.')}><CopyIcon />Copy badge</Button>
        </div>
      </section>
      <Routes user={u} users={users} country={country} />
      <Year user={u} updatedAt={updatedAt} />
      <section className="halves"><Points user={u} />{u.claude && <WithClaude user={u} />}</section>
      <Beside user={u} rank={rank} users={users} country={country} />
    </main>
  );
}

/** Each other ranking as a flight towards number one. */
function Routes({ user: u, users, country }: { user: User; users: User[]; country: Country }) {
  const root = useRef<HTMLElement>(null);
  const routes = useMemo(() => LENSES.slice(1).map((lens) => {
    const list = rankBy([...users], lens);
    const at = list.findIndex((x) => x.login === u.login) + 1;
    return { lens, at, of: list.length, way: list.length > 1 ? 1 - (at - 1) / (list.length - 1) : 1 };
  }), [users, u]);
  const grounded = routes.filter((route) => !route.at).map((route) => route.lens.title);
  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.from('.flown', { width: '0%', duration: 1.3, ease: 'power3.out', stagger: 0.09, scrollTrigger: { trigger: root.current, start: 'top 72%' } });
  }, { scope: root });
  return (
    <section className="band routes" ref={root}>
      <h2>Other ranks {inside(country.name)}</h2>
      <ul>
        {routes.filter((route) => route.at).map(({ lens, at, of, way }) => (
          <li key={lens.key} className={cn(lens.key === 'claude' && 'clay')}>
            <Link to={`/country/${country.slug}?by=${lens.key}`}>
              <span className="what">{lens.title}<small>{show(lens, u)}</small></span>
              <span className={cn('track', way > 0.93 && 'landed')} aria-hidden="true"><span className="flown" style={{ width: `${way * 100}%` }}><PlaneIcon /></span></span>
              <b>#{at}<small> of {of}</small></b>
            </Link>
          </li>
        ))}
      </ul>
      {grounded.length > 0 && <p>No rank yet under {new Intl.ListFormat('en-GB', { type: 'disjunction' }).format(grounded)}.</p>}
    </section>
  );
}

const DAYS = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];

function Year({ user: u, updatedAt }: { user: User; updatedAt: string }) {
  const busiest = u.weeks.indexOf(Math.max(...u.weeks));
  const day = u.weekdays.indexOf(Math.max(...u.weekdays));
  const figures = [[num(u.activeDays), 'active days'], [streakDays(u.longestStreak), 'days in the longest streak'], [num(u.prs), u.prs === 1 ? 'pull request' : 'pull requests'], [num(u.issues), u.issues === 1 ? 'issue' : 'issues']];
  if (!u.weeks[busiest]) return <section className="band year"><h2>A quiet year</h2><p>GitHub shows no contributions from {u.login} in the last twelve months.</p></section>;
  return (
    <section className="band year">
      <h2>Busiest in the {weekName(weekStarts(u.weeks, updatedAt)[busiest])}</h2>
      {u.private > 0 && <p>Weeks include private work.</p>}
      <Skyline weeks={u.weeks} updatedAt={updatedAt} />
      <div className="figures">
        <dl>{figures.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <div><p>Most active on {DAYS[day]}</p><Weekdays weekdays={u.weekdays} /></div>
      </div>
    </section>
  );
}

/** Each part is as tall as the points it can give and as full as the points earned, so the filled area is the score. */
const Points = ({ user: u }: { user: User }) => (
  <div className="points">
    <h2>Where the {num(u.score)} comes from</h2>
    <motion.ul initial="off" whileInView="on" viewport={{ once: true, amount: 0.3 }}>
      {SCORE_PARTS.map((part, i) => (
        <li key={part.key} style={{ flexGrow: part.weight }}>
          <span>{part.label}</span>
          <span className="tank" aria-hidden="true"><motion.i variants={{ off: { scaleX: 0 }, on: { scaleX: part.of(u) } }} transition={{ delay: i * 0.08, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }} /></span>
          <b>{Math.round(part.of(u) * part.weight)}<small> of {part.weight}</small></b>
        </li>
      ))}
    </motion.ul>
    <Link to="/how">How the score works</Link>
  </div>
);

function WithClaude({ user: u }: { user: User }) {
  const [count, share] = [claudeCommits(u), claudeShare(u)];
  const lit = share ? Math.max(1, Math.round(share)) : 0;
  const note = !count ? 'No public commits this year name Claude as co-author.'
      : share === null ? 'They ship public commits with Claude, but their work is copied into so many repositories that a count would mislead.'
        : `${num(count)} public commit${count === 1 ? '' : 's'} this year name${count === 1 ? 's' : ''} Claude as co-author. Each seat is 1% of the commits GitHub search finds.`;
  return (
    <div className="with-claude">
      <h2>Written with Claude</h2>
      <div>
        <div><strong>{share === null ? 'Yes' : `${share}%`}</strong><p>{note}</p>
          {count > 0 && <a href={`https://github.com/search?type=commits&q=${encodeURIComponent(`author:${u.login} "noreply@anthropic.com"`)}`}>See them on GitHub</a>}</div>
        {share !== null && (
          <motion.ol className="hundred" aria-hidden="true" initial="off" whileInView="on" viewport={{ once: true, amount: 0.3 }}>
            {Array.from({ length: 100 }, (_, i) => <motion.li key={i} className={i < lit ? 'lit' : ''} variants={{ off: { scale: 0 }, on: { scale: 1 } }} transition={{ delay: i * 0.006, type: 'spring', stiffness: 420, damping: 24 }} />)}
          </motion.ol>
        )}
      </div>
    </div>
  );
}

/** Who is just ahead and just behind, and by how much. */
function Beside({ user: u, rank, users, country }: { user: User; rank: number; users: User[]; country: Country }) {
  const gap = (other: User, word: string) => (other.score === u.score ? 'Level on points' : `${Math.abs(other.score - u.score)} point${Math.abs(other.score - u.score) === 1 ? '' : 's'} ${word}`);
  const [above, below] = [users[rank - 2], users[rank]];
  return (
    <nav className="beside" aria-label={`Next to ${u.login} in the ranking`}>
      {above ? <Link to={`/dev/${country.slug}/${above.login}`}><ArrowUpIcon /><Face id={above.id} login={above.login} size={64} /><span><small>#{rank - 1}, {gap(above, 'ahead')}</small><b>{above.login}</b></span></Link>
        : <Link to={`/country/${country.slug}`}><ArrowUpIcon /><span><small>Nobody is ahead</small><b>Number one {inside(country.name)}</b></span></Link>}
      {below ? <Link to={`/dev/${country.slug}/${below.login}`}><ArrowDownIcon /><Face id={below.id} login={below.login} size={64} /><span><small>#{rank + 1}, {gap(below, 'behind')}</small><b>{below.login}</b></span></Link>
        : <Link to={`/country/${country.slug}`}><ArrowDownIcon /><span><small>End of the list</small><b>Everyone {inside(country.name)}</b></span></Link>}
    </nav>
  );
}
