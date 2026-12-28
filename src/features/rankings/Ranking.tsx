'use client';
import { DownloadIcon } from 'lucide-react';
import { useDeferredValue, useMemo, type ReactNode } from 'react';
import type { Lens, Row } from '@pipeline/metrics.mjs';
import { Loader } from '@/components/Loader';
import { Segments } from '@/components/Segments';
import { Button } from '@/components/ui/button';
import { LENS_NOTES, nextTab, tabOf } from '@/lib/lenses';
import { save } from '@/lib/share';
import { Cuts } from './Cuts';
import { csv } from './csv';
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
  /** How many there will be, while only the first are here. */
  coming?: number;
  busy?: boolean;
  /** What a download is called. */
  file: string;
  /** What to say about a name that isn't in this ranking. */
  stranger: ReactNode;
  /** The pickers that belong to this ranking. */
  children: ReactNode;
};

/** The tabs, the filters and the table: the part that the world and every country share. */
export function Ranking({ filters, lens, ranked, shown, coming, busy, file, stranger, home, moves, children }: Props) {
  const { get, set } = filters;
  const q = useDeferredValue(get('q').trim().toLowerCase());
  const places = useMemo(() => new Map(ranked.map((u, i) => [u.login, i + 1])), [ranked]);
  const partial = coming !== undefined;
  const list = q && !partial ? shown.filter((u) => u.login.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)) : shown;
  const rank = (key: string) => set({ by: key === 'score' ? '' : key });
  const pane = useSwipe<HTMLDivElement>((step) => { const next = nextTab(filters.lens, step); if (next) rank(next); });
  const all = !!q || !!get('all') || (coming ?? list.length) <= FIRST;
  const waiting = busy || (partial && all);
  const download = () => save(new File([csv(list, places)], `rankfile-${file}-${lens.key}.csv`, { type: 'text/csv' }));
  return (
    <div className="page flush">
      <div className="toolbar"><LensTabs value={tabOf(filters.lens)} onChange={rank} /></div>
      <div className="lens-note">
        <p>{LENS_NOTES[filters.lens.key]}</p>
        <Cuts lens={lens} ranked={partial || busy ? undefined : ranked} />
        {tabOf(filters.lens) === 'contributions' && <Segments label="Which contributions" value={filters.lens.key} onChange={rank} options={[{ key: 'contributions', label: 'Public' }, { key: 'total', label: 'Total' }]} />}
      </div>
      <div className="filters">
        <Find value={get('q')} onChange={(value) => set({ q: value })} />
        <div className="pickers rail">{children}</div>
        <span role="status">{list.length < ranked.length && `${list.length} of ${ranked.length}`}</span>
        <Button variant="secondary" className="max-[860px]:hidden" onClick={download} disabled={waiting || partial || !list.length}><DownloadIcon />Download CSV</Button>
      </div>
      <div ref={pane} className="pane" aria-busy={waiting}>
        {waiting && <Loader size={88} />}
        {list.length > 0
          ? <RankTable users={all ? list : list.slice(0, FIRST)} lens={lens} places={places} home={home} moves={moves && lens.key === 'score'} />
          : <div className="empty">{q ? <><b>No “{get('q').trim()}” here</b>{stranger}</> : <><b>No one matches</b><p>Try clearing a filter.</p></>}</div>}
        {!all && <Button variant="secondary" onClick={() => set({ all: '1' })}>Show all {coming ?? list.length}</Button>}
      </div>
    </div>
  );
}
