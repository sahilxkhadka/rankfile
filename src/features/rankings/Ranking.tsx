'use client';
import { useMemo, type ReactNode } from 'react';
import type { Lens, Row } from '@pipeline/metrics.mjs';
import { Link } from '@/components/Link';
import { Loader } from '@/components/Loader';
import { Picker } from '@/components/Picker';
import { Segments } from '@/components/Segments';
import { LENS_HELP, LENS_NOTES, nextTab, tabOf } from '@/lib/lenses';
import { languagesOf } from '@/lib/tally';
import { every, type Filters } from './filters';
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
  /** How many there will be, while only the first are here. */
  coming?: number;
  busy?: boolean;
  /** Says something about these people, instead of what the ranking counts. */
  note?: string;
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
  const shown = language && coming === undefined ? ranked.filter((u) => u.language === language) : ranked;
  const count = coming ?? shown.length;
  const all = !!get('all') || count <= FIRST;
  const waiting = busy || (coming !== undefined && all);
  return (
    <div className="page flush">
      <div className="toolbar"><LensTabs value={tabOf(filters.lens)} onChange={rank} /></div>
      <div className="lens-note">
        <p>{note ?? LENS_NOTES[key]} {LENS_HELP[key] && <Link href={LENS_HELP[key]}>How it works</Link>}</p>
        <div className="filters">
          <span role="status" className="sr">{shown.length < ranked.length && `${shown.length} of ${ranked.length}`}</span>
          {tabOf(filters.lens) === 'contributions' && <Segments label="Which contributions" value={key} onChange={rank} options={[{ key: 'contributions', label: 'Public' }, { key: 'total', label: 'Total' }]} />}
          <Picker label="Language" text={language ? undefined : 'Language'} value={language} onChange={(value) => set({ language: value })} options={every('Every language', languages.some(({ name }) => name === language) || !language ? languages : [{ name: language, count: 0 }, ...languages])} />
          {children}
        </div>
      </div>
      <div ref={pane} className="pane" aria-busy={waiting}>
        {waiting && <Loader size={88} />}
        <div className="board">
          {shown.length > 0
            ? <RankTable users={all ? shown : shown.slice(0, FIRST)} lens={lens} places={places} home={home} moves={moves && lens.key === 'score'} />
            : <p className="empty">No one here matches. <button type="button" onClick={() => set({ language: '', city: '' })}>Clear the filters</button></p>}
          {!all && <button type="button" className="more" onClick={() => set({ all: '1' })}>Show all {count}</button>}
        </div>
      </div>
    </div>
  );
}
