'use client';
import { useDeferredValue, useMemo, type ReactNode } from 'react';
import type { Lens, Row } from '@pipeline/metrics.mjs';
import { Button } from '@/components/ui/button';
import { LENS_NOTES, nextLens } from '@/lib/lenses';
import type { Filters } from './filters';
import { Find } from './Find';
import { LensTabs } from './LensTabs';
import { RankTable, type RankTableProps } from './RankTable';
import { useSwipe } from './swipe';

const FIRST = 25;

type Props = Pick<RankTableProps, 'home' | 'moves'> & {
  filters: Filters;
  /** What the table shows now. It trails the chosen tab while that ranking downloads. */
  lens: Lens;
  /** Everyone, in order, which sets their place. */
  ranked: Row[];
  /** Whoever the filters leave. */
  shown: Row[];
  find: string;
  busy?: boolean;
  /** The pickers that belong to this ranking. */
  children: ReactNode;
};

/** The tabs, the filters and the table: the part that the world and every country share. */
export function Ranking({ filters, lens, ranked, shown, find, busy, home, moves, children }: Props) {
  const { get, set } = filters;
  const q = useDeferredValue(get('q').trim().toLowerCase());
  const places = useMemo(() => new Map(ranked.map((u, i) => [u.login, i + 1])), [ranked]);
  const list = q ? shown.filter((u) => u.login.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)) : shown;
  const rank = (key: string) => set({ by: key === 'score' ? '' : key });
  const pane = useSwipe<HTMLDivElement>((step) => { const next = nextLens(filters.lens.key, step); if (next) rank(next); });
  const all = !!q || !!get('all') || list.length <= FIRST;
  return (
    <div className="page flush">
      <div className="toolbar"><LensTabs value={filters.lens.key} onChange={rank} /></div>
      <p className="lens-note">{LENS_NOTES[filters.lens.key]}</p>
      <div className="filters">
        <Find value={get('q')} onChange={(value) => set({ q: value })} label={find} />
        <div className="pickers rail">{children}</div>
        <span role="status">{list.length < ranked.length && `${list.length} of ${ranked.length}`}</span>
      </div>
      <div ref={pane} className="pane" aria-busy={busy}>
        <RankTable users={all ? list : list.slice(0, FIRST)} lens={lens} places={places} home={home} moves={moves && lens.key === 'score'} />
        {!all && <Button variant="secondary" onClick={() => set({ all: '1' })}>Show all {list.length}</Button>}
      </div>
    </div>
  );
}
