'use client';
import NextLink from 'next/link';
import { useState, type ReactNode } from 'react';
import { Face } from '@/components/Face';
import { Follow, Link } from '@/components/Link';
import { buttonVariants } from '@/components/ui/button';
import { plural } from '@/lib/format';
import { hovers } from '@/lib/media';
import { devPath } from '@/lib/site';

/** `commits` is null for someone not checked yet, `share` when a percentage would mislead. */
export type Square = { login: string; id: number; country: string; late?: boolean; commits: number | null; share: number | null };

const RANKS = [1, 50, 100, 150, 200, 250, 300, 350];
const CLAUDE = 81847;

/** Five shades, as on GitHub: none, then under 5%, 20% and 50% of someone's commits, then the rest. */
const level = ({ commits, share }: Square) => (commits ? 1 + [5, 20, 50].filter((from) => (share ?? 0) >= from).length : 0);
const page = (square: Square) => devPath(square.country, square);

function note({ commits, share }: Square) {
  if (commits === null) return 'Not checked yet';
  if (!commits) return 'No public commits with Claude this year';
  return share === null ? 'Commits with Claude, count unclear' : `${plural(commits, 'commit')} with Claude, ${share}% of the total`;
}

/** The world's best as a contribution graph: a square each, seven to a column, darker the more they commit with Claude. */
export function Graph({ squares, children }: { squares: Square[]; children: ReactNode }) {
  const [picked, setPicked] = useState(() => squares.find((square) => level(square) === 4) ?? squares[0]);
  return (
    <>
      <div className="graph">
        <div aria-hidden="true">
          <p className="ticks">{RANKS.map((rank) => <span key={rank} style={{ gridColumnStart: Math.ceil(rank / 7) }}>#{rank}</span>)}</p>
          <div className="squares">
            {squares.map((square) => (
              <NextLink key={square.login} prefetch={false} tabIndex={-1} href={page(square)} className={`heat-${level(square)}${picked === square ? ' on' : ''}`}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setPicked(square)}
                // A finger can't hover, so the first tap names the person and the second opens them.
                onClick={(e) => { if (picked !== square && !hovers()) { e.preventDefault(); setPicked(square); } }}><Follow /></NextLink>
            ))}
          </div>
        </div>
        <footer>
          {children}
          <span className="key" aria-hidden="true">Less {[0, 1, 2, 3, 4].map((shade) => <i key={shade} className={`heat-${shade}`} />)} More</span>
        </footer>
      </div>
      <div className="commit">
        <NextLink key={picked.login} prefetch={false} href={page(picked)}>
          <span className="authors"><Face id={picked.id} login={picked.login} />{!!picked.commits && <Face id={CLAUDE} login="claude" />}</span>
          <span><b>{note(picked)}</b>{picked.login}{!!picked.commits && ' and claude'} <small>World #{squares.indexOf(picked) + 1}</small></span>
          <Follow />
        </NextLink>
        <Link className={buttonVariants({ variant: 'secondary' })} href="/rankings?by=claude">See the Claude ranking</Link>
      </div>
    </>
  );
}
