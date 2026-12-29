'use client';
import { useMemo, type ReactNode } from 'react';
import type { Lens, Row } from '@pipeline/metrics.mjs';
import { Loader } from '@/components/Loader';
import { Picker } from '@/components/Picker';
import { Segments } from '@/components/Segments';
import { nextTab, tabOf } from '@/lib/lenses';
import { languagesOf } from '@/lib/tally';
import { plain } from '@/lib/debounce';
import { openSearch } from '@/features/search/open';
import { every, type Filters } from './filters';
import { NameFilter } from './NameFilter';
import { LensTabs } from './LensTabs';
import { RankTable, type RankTableProps } from './RankTable';
import { useSwipe } from './swipe';

const FIRST = 25;

type Props = Pick<RankTableProps, 'home' | 'moves' | 'note'> & {
  filters: Filters;
  /** What the table shows now. It trails the chosen tab while that ranking downloads. */
  lens: Lens;
  /** Everyone, in order, which sets their place. */
  ranked: Row[];
  /** How many there will be, while only the first are here. */
  coming?: number;
  busy?: boolean;
  /** A picker of its own. */
  children?: ReactNode;
};

/** The tabs, the filters and the table: the part that the world and every country share. */
export function Ranking({ filters, lens, ranked, coming, busy, note, home, moves, children }: Props) {
  const { get, set } = filters;
  const { key } = filters.lens;
  const places = useMemo(() => new Map(ranked.map((u, i) => [u.login, i + 1])), [ranked]);
  const rank = (next: string) => set({ by: next === 'score' ? '' : next });
  const pane = useSwipe<HTMLDivElement>((step) => { const next = nextTab(filters.lens, step); if (next) rank(next); });
  const languages = useMemo(() => languagesOf(ranked).map(([name, count]) => ({ name, count })), [ranked]);
  const language = get('language');
  const name = get('q');
  const sought = coming === undefined ? plain(name) : '';
  const shown = coming === undefined && (language || sought)
    ? ranked.filter((u) => (!language || u.language === language) && (!sought || u.login.toLowerCase().includes(sought) || u.name?.toLowerCase().includes(sought)))
    : ranked;
  const count = coming ?? shown.length;
  const all = !!get('all') || count <= FIRST;
  const waiting = busy || (coming !== undefined && (all || !!name));
  return (
    <div className="page flush">
      <div className="toolbar"><LensTabs value={tabOf(filters.lens)} onChange={rank} /></div>
      <div className="filters">
        <span role="status" className="sr">{shown.length < ranked.length && `${shown.length} of ${ranked.length}`}</span>
        <NameFilter value={name} onChange={(value) => set({ q: value })} busy={!!waiting} />
        <div className="picks">
          {tabOf(filters.lens) === 'contributions' && <Segments label="Which contributions" value={key} onChange={rank} options={[{ key: 'contributions', label: 'Public' }, { key: 'total', label: 'Total' }]} />}
          <Picker label="Language" text={language ? undefined : 'Language'} value={language} onChange={(value) => set({ language: value })} options={every('Every language', languages.some(({ name }) => name === language) || !language ? languages : [{ name: language, count: 0 }, ...languages])} />
          {children}
        </div>
      </div>
      <div ref={pane} className="pane" aria-busy={waiting} data-sought={!!name}>
        {waiting && <Loader size={88} />}
        <div className="board">
          {shown.length > 0
            ? <RankTable users={all ? shown : shown.slice(0, FIRST)} lens={lens} places={places} home={home} moves={moves && lens.key === 'score'} note={note} sought={sought} />
            : <p className="empty">No one here matches. <button type="button" onClick={() => set({ language: '', city: '', q: '' })}>Clear the filters</button></p>}
          {!all && <button type="button" className="more" onClick={() => set({ all: '1' })}>Show all {count}</button>}
          {sought && all && <button type="button" className="more" onClick={() => openSearch(name)}>Search every country</button>}
        </div>
      </div>
    </div>
  );
}
