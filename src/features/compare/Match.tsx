import type { Row } from '@pipeline/metrics.mjs';
import { ArrowLeftRightIcon, LinkIcon } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { Face } from '@/components/Face';
import { Link } from '@/components/Link';
import { PictureButton } from '@/components/PictureButton';
import { Button } from '@/components/ui/button';
import { inside, num } from '@/lib/format';
import { roundFlag } from '@/lib/flags';
import { copy } from '@/lib/share';
import { devPath } from '@/lib/site';
import type { Place, Work } from '@/lib/types';
import { Common } from './Common';
import { Parts } from './Parts';
import { Rounds } from './Rounds';
import { tally, type Side } from './rounds';
import { Weave } from './Weave';
import { Year } from './Year';

/** Someone in a comparison: their row, where they are ranked, and the projects they work on. */
export type Player = { user: Row; place: Place; rank: number; work: Work[] };
type Props = { a: Player; b: Player; updatedAt: string; busy: boolean; change: (side: Side) => void; swap: () => void };

export function Match({ a, b, updatedAt, busy, change, swap }: Props) {
  const score = tally(a.user, b.user);
  return (
    <div className="match" aria-busy={busy}>
      <section className="arena">
        <Weave a={a.user.weeks} b={b.user.weeks} />
        <Corner {...a} side="a" change={change} />
        <div className="tally">
          <p><span className="sr">{a.user.login} is ahead in {score[0]}, {b.user.login} in {score[1]}</span><Points value={score[0]} won={score[0] >= score[1]} /><i aria-hidden="true">:</i><Points value={score[1]} won={score[1] >= score[0]} /></p>
          <Button variant="secondary" size="round" onClick={swap} aria-label="Swap sides" title="Swap sides"><ArrowLeftRightIcon /></Button>
        </div>
        <Corner {...b} side="b" change={change} />
      </section>
      <Send a={a} b={b} />
      <Year a={a.user} b={b.user} updatedAt={updatedAt} />
      <div className="match-halves"><Rounds a={a.user} b={b.user} /><div><Parts a={a.user} b={b.user} /><Common a={a} b={b} /></div></div>
    </div>
  );
}

/** A number that rolls over when it changes. */
const Points = ({ value, won }: { value: number; won: boolean }) => (
  <span className={won ? 'won' : undefined} aria-hidden="true">
    <AnimatePresence mode="popLayout" initial={false}>
      <m.b key={value} initial={{ y: '60%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-60%', opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>{value}</m.b>
    </AnimatePresence>
  </span>
);

export const Portrait = ({ user }: { user: Row }) => <span className="portrait"><Face key={user.login} id={user.id} login={user.login} size={176} eager /></span>;

function Corner({ user: u, place, rank, side, change }: Player & { side: Side; change: (side: Side) => void }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <m.div key={u.login} className={`corner ${side}`} initial={{ opacity: 0, x: side === 'a' ? -30 : 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ type: 'spring', stiffness: 260, damping: 28 }}>
        <Link href={devPath(place.slug, u)}><Portrait user={u} /></Link>
        <div>
          <Link href={devPath(place.slug, u)}><b className={u.login.length > 13 ? 'long' : undefined}>{u.login}</b></Link>
          <span><img src={roundFlag(place.iso)} alt="" width={20} height={20} />#{num(rank)}<em> {inside(place.name)}</em></span>
          <Button variant="secondary" onClick={() => change(side)} aria-label={`Change ${u.login}`}>Change</Button>
        </div>
      </m.div>
    </AnimatePresence>
  );
}

/** Ways to pass the comparison on. */
const Send = ({ a, b }: { a: Player; b: Player }) => (
  <div className="actions">
    <PictureButton what="picture" text={`${a.user.login} or ${b.user.login}? Compared on Rankfile`} draw={async () => (await import('./card')).drawMatch(a, b)} />
    <Button variant="secondary" onClick={() => void copy(location.href, 'Link copied.')}><LinkIcon />Copy link</Button>
  </div>
);
