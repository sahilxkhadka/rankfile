import { motion, useSpring } from 'motion/react';
import { ArrowLeftRightIcon, CopyIcon, DownloadIcon, Share2Icon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { Crumbs } from '../components/Crumbs';
import { Face } from '../components/Face';
import { Meter, Weekdays, YearRing } from '../components/Year';
import { canShare, drawCard, save } from '../lib/card';
import { num, signed, useCountry, useData, type Country, type CountryFile, type User } from '../lib/data';
import { usePage } from '../lib/page';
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
  const { users } = useData<CountryFile>(`countries/${country.slug}`);
  const at = users.findIndex((u) => u.login.toLowerCase() === login.toLowerCase());
  if (at < 0) return <Missing login={login} />;
  return <Open user={users[at]} rank={at + 1} country={country} users={users} />;
}

function Open({ user: u, rank, country, users }: { user: User; rank: number; country: Country; users: User[] }) {
  usePage(u.login);
  const rx = useSpring(0, { stiffness: 200, damping: 20 });
  const ry = useSpring(0, { stiffness: 200, damping: 20 });
  const marks = stamps(u);
  const ranks = useMemo(() => LENSES.map((lens) => ({ lens, at: rankBy([...users], lens).findIndex((x) => x.login === u.login) + 1 })), [users, u]);
  const [above, below] = [users[rank - 2], users[rank]];
  const share = claudeShare(u);
  const [drawing, setDrawing] = useState(false);
  const shares = canShare();
  const base = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}`;
  const badge = `[![Wander GitRank](${base}badge/${country.slug}/${u.login}.svg)](${base}#/dev/${country.slug}/${u.login})`;
  const copy = async (text: string, done: string) => { try { await navigator.clipboard.writeText(text); toast(done); } catch { toast("Your browser blocked copying."); } };
  const send = async (file: File, again = false) => {
    try {
      await navigator.share({ files: [file], text: `${u.name} is #${rank} in ${country.name} on Wander GitRank`, url: `${base}#/dev/${country.slug}/${u.login}` });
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
    <main className="page passport-page">
      <Crumbs trail={[['/', 'Home'], ['/countries', 'Countries'], [`/country/${country.slug}`, country.name]]} here={u.login} />
      <motion.section className="passport" style={{ rotateX: rx, rotateY: ry }} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 18 }}
        onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); ry.set(((e.clientX - r.left) / r.width - 0.5) * 7); rx.set((0.5 - (e.clientY - r.top) / r.height) * 7); }}
        onPointerLeave={() => { rx.set(0); ry.set(0); }}>
        <div className="cover">
          <Face id={u.id} login={u.login} size={132} />
          <h1>{u.name}</h1>
          <a href={`https://github.com/${u.login}`}>@{u.login}</a>
          <dl>
            <div><dt>In {country.name}</dt><dd>#{rank}</dd></div>
            <div><dt>Overall score</dt><dd>{u.score}</dd></div>
          </dl>
          <p>{[u.location, u.company, `on GitHub since ${u.since}`].filter(Boolean).join(', ')}</p>
        </div>
        <YearRing weeks={u.weeks}><b>{num(u.contributions)}</b><span>{u.private > 0 ? <>public this year <br />{num(u.private)} private</> : <>contributions <br />this year</>}</span></YearRing>
        <ul className="stamps" aria-label="Stamps">
          {marks.map((s, i) => (
            <motion.li key={s.key} className={s.key === 'claude' ? 'clay' : ''} initial={{ scale: 2.6, opacity: 0, rotate: 0 }} animate={{ scale: 1, opacity: 1, rotate: ((i * 47) % 17) - 8 }} transition={{ delay: 0.7 + i * 0.16, type: 'spring', stiffness: 420, damping: 22 }}><b>{s.title}</b><span>{s.note}</span></motion.li>
          ))}
          {!marks.length && <li className="blank">No stamps yet. Long streaks, reviews and a rising year earn them.</li>}
        </ul>
      </motion.section>

      <div className="actions">
        <Button onClick={card} disabled={drawing}>{shares ? <Share2Icon /> : <DownloadIcon />}{shares ? 'Share card' : 'Download share card'}</Button>
        <Link className={buttonVariants({ variant: 'secondary' })} to={`/compare?a=${country.slug}/${u.login}`}><ArrowLeftRightIcon />Compare</Link>
        <Button variant="secondary" onClick={() => copy(badge, 'Badge copied. Paste it in your README.')}><CopyIcon />Copy badge</Button>
      </div>

      <h2 className="part">Ranks in {country.name}</h2>
      <ul className="standing">
        {ranks.map(({ lens, at }) => (
          <li key={lens.key} className={`${lens.key === 'claude' ? 'clay' : ''}${at ? '' : ' out'}`}>
            <Link to={`/country/${country.slug}${lens.key === 'score' ? '' : `?by=${lens.key}`}`}><span>{lens.title}</span><b>{at ? `#${at}` : 'Not ranked'}</b><small>{lens.key === 'claude' && !u.claude ? 'Not checked yet' : show(lens, u)}</small></Link>
          </li>
        ))}
      </ul>

      <h2 className="part">The past year</h2>
      <section className="facts">
        <div><h3>Where the score comes from</h3>
          <ul className="parts">{SCORE_PARTS.map((p, i) => <li key={p.key}><span>{p.label}</span><Meter value={p.of(u)} delay={i * 0.07} /><b>{Math.round(p.of(u) * p.weight)}<small> of {p.weight}</small></b></li>)}</ul>
        </div>
        <div><h3>Busiest days</h3><Weekdays weekdays={u.weekdays} /></div>
        <div className="clay-panel"><h3>With Claude</h3>
          {!u.claude ? <p>Not checked yet. The next refresh picks this up.</p> : claudeCommits(u) ? <>
            <strong>{share === null ? 'Yes' : `${share}%`}</strong>
            <p>{share === null ? 'They ship public commits with Claude, but their work is copied into so many repositories that a count would mislead.' : `${claudeCommits(u) === 1 ? '1 public commit this year names' : `${num(claudeCommits(u))} public commits this year name`} Claude as co-author, ${share}% of what GitHub search finds.`}</p>
            <a href={`https://github.com/search?type=commits&q=${encodeURIComponent(`author:${u.login} "noreply@anthropic.com"`)}`}>See them on GitHub</a>
          </> : <p>No public commits with Claude as co-author this year.</p>}
        </div>
      </section>
      <dl className="numbers">
        {([['Current streak', `${streakDays(u.streak)} days`], ['Longest streak', `${streakDays(u.longestStreak)} days`], ['Active days', num(u.activeDays)], ['Change in 13 weeks', signed(u.momentum)], ['Pull requests', num(u.prs)], ['Reviews', num(u.reviews)], ['Issues', num(u.issues)], ['Followers', num(u.followers)], ['Stars', num(u.stars)], ['Private contributions', num(u.private)]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        {u.topRepo && <div><dt>Most-starred repository</dt><dd><a href={`https://github.com/${u.login}/${u.topRepo.name}`}>{u.topRepo.name}</a></dd></div>}
        {u.language && <div><dt>Main language</dt><dd>{u.language}</dd></div>}
      </dl>
      <nav className="turn" aria-label="Neighbours in the ranking">
        {above ? <Link to={`/dev/${country.slug}/${above.login}`}><span>#{rank - 1} in {country.name}</span><b>{above.login}</b></Link> : <Link to={`/country/${country.slug}`}><span>Top of the list</span><b>All of {country.name}</b></Link>}
        {below ? <Link to={`/dev/${country.slug}/${below.login}`}><span>#{rank + 1} in {country.name}</span><b>{below.login}</b></Link> : <Link to={`/country/${country.slug}`}><span>End of the list</span><b>All of {country.name}</b></Link>}
      </nav>
    </main>
  );
}
