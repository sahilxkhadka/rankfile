'use client';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useState } from 'react';
import { Face } from '@/components/Face';
import { Link } from '@/components/Link';
import { buttonVariants } from '@/components/ui/button';

/** `fill` is how much of the seat is coloured, in percent. */
export type Seat = { login: string; id: number; country: string; fill: number; note: string };

/** The highest scores as seats on a plane, six to a row. The filled ones fly with Claude. */
export function Cabin({ seats }: { seats: Seat[] }) {
  const [over, setOver] = useState<Seat | null>(null);
  return (
    <>
      <div className="fuselage" aria-hidden="true" onPointerLeave={(e) => e.pointerType === 'mouse' && setOver(null)}>
        <div className="seats">
          {seats.map((seat) => (
            <Link key={seat.login} tabIndex={-1} href={`/dev/${seat.country}/${seat.login}`} className={`seat${seat.fill ? ' lit' : ''}${over === seat ? ' on' : ''}`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(seat)}
              // A finger can't hover, so the first tap names the person and the second opens them.
              onClick={(e) => { if (over !== seat) { e.preventDefault(); setOver(seat); } }}>
              {seat.fill > 0 && <i style={{ height: `${seat.fill}%` }} />}
            </Link>
          ))}
        </div>
      </div>
      <div className="manifest">
        <AnimatePresence mode="popLayout" initial={false}>
          <m.p key={over?.login ?? 'none'} aria-hidden="true" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={{ duration: 0.18 }}>
            {over ? <Link tabIndex={-1} href={`/dev/${over.country}/${over.login}`}><Face key={over.id} id={over.id} login={over.login} /><span><b>{over.login}</b>{over.note}</span></Link> : 'Fuller seats have more commits written with Claude. Pick one to see who it is.'}
          </m.p>
        </AnimatePresence>
        <Link className={buttonVariants({ variant: 'secondary' })} href="/rankings?by=claude">See the Claude ranking</Link>
      </div>
    </>
  );
}
