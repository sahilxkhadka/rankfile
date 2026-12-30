'use client';
import { PROJECT_LISTS as LISTS, inList, sortsOf, type ProjectList, type ProjectSort } from '@pipeline/projects.mjs';
import { ArrowDownWideNarrowIcon } from 'lucide-react';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { toast } from 'sonner';
import { Info } from '@/components/Info';
import { Link } from '@/components/Link';
import { Loader } from '@/components/Loader';
import { Mark } from '@/components/Mark';
import { Picker } from '@/components/Picker';
import { Tabs } from '@/components/Tabs';
import { every } from '@/features/rankings/filters';
import { NameFilter } from '@/features/rankings/NameFilter';
import { useSwipe } from '@/features/rankings/swipe';
import { plain } from '@/lib/debounce';
import { compact, num } from '@/lib/format';
import { loadProjects } from '@/lib/load';
import { useQuery } from '@/lib/query';
import { projectPath } from '@/lib/site';
import { languagesOf } from '@/lib/tally';
import type { ProjectRow } from '@/lib/types';
import { Faces } from './Faces';

const FIRST = 25;
/** Rows added with every press of the button at the foot, because a thousand at once make a phone stutter. */
const MORE = 100;

/** Stays for as long as the visitor does, so that going back finds the list as it was, at the same height. */
let loaded: ProjectRow[] | undefined;

const stars = (p: ProjectRow) => `${compact(p.stars)} stars`;
const open = (p: ProjectRow) => p.starter + p.help;
/** What stands under the number at the end of a row: what the group is about, unless that is the number itself. */
const NOTE: Record<ProjectList['key'], (p: ProjectRow, sort: ProjectSort) => string> = {
  all: (p, sort) => (sort.key === 'stars' ? `${compact(p.forks)} forks` : stars(p)),
  help: (p, sort) => (sort.key !== 'issues' ? `${num(open(p))} ${open(p) === 1 ? 'issue' : 'issues'}` : p.starter ? `${num(p.starter)} for beginners` : 'help wanted'),
  one: (p) => `${p.lead}% by one`,
};

/** The list of projects. `rows` is the start of the first tab, which comes with the page. The rest downloads behind it. */
export function Projects({ rows, count, updatedAt }: { rows: ProjectRow[]; count: number; updatedAt: string }) {
  const [query, set] = useQuery();
  const [all, setAll] = useState(loaded);
  useEffect(() => { loadProjects().then((list) => setAll(loaded = list), () => toast("The projects didn't load. Try again.")); }, []);
  const list = LISTS.find(({ key }) => key === query.get('by')) ?? LISTS[0];
  const sorts = sortsOf(list), sort = sorts.find(({ key }) => key === query.get('sort')) ?? sorts.find(({ key }) => key === list.sort)!;
  const plainly = list === LISTS[0] && sort.key === list.sort;
  const language = query.get('language') ?? '', sought = plain(query.get('q') ?? '');
  const room = Number(query.get('rows')) || FIRST;
  const show = (key: string) => set({ by: key === LISTS[0].key ? '' : key, sort: '', rows: '' });
  const pane = useSwipe<HTMLDivElement>((step) => { const next = LISTS[LISTS.indexOf(list) + step]; if (next) show(next.key); });

  const ranked = useMemo(() => (all ? inList(all, list, updatedAt, sort) : plainly ? rows : []), [all, list, sort, plainly, rows, updatedAt]);
  const languages = useMemo(() => languagesOf(ranked).map(([name, count]) => ({ name, count })), [ranked]);
  // A language has its own first and second. Searching only narrows down what is in sight, so everyone keeps their place.
  const placed = useMemo(() => (language ? ranked.filter((p) => p.language === language) : ranked).map((p, i) => ({ p, place: i + 1 })), [ranked, language]);
  const shown = sought ? placed.filter(({ p }) => p.name.toLowerCase().includes(sought)) : placed;
  const waiting = !all && (!plainly || !!language || !!sought);
  const total = all ? shown.length : count;
  return (
    <div className="page flush">
      <div className="toolbar"><Tabs label="Which projects" value={list.key} tabs={LISTS.map(({ key, title }) => ({ key, label: title }))} onChange={show} /></div>
      <div className="filters sorting">
        <span role="status" className="sr">{shown.length < ranked.length && `${shown.length} of ${ranked.length}`}</span>
        <NameFilter label="Search projects" value={query.get('q') ?? ''} onChange={(value) => set({ q: value, rows: '' })} busy={waiting} />
        <div className="picks">
          <Picker label="Sort by" text={<span className="sorted"><ArrowDownWideNarrowIcon aria-hidden="true" />{sort.title}</span>} value={sort.key} onChange={(value) => set({ sort: value === list.sort ? '' : value, rows: '' })} options={sorts.map(({ key, title }) => ({ value: key, label: title }))} />
          <Picker label="Language" text={language ? undefined : 'Language'} value={language} onChange={(value) => set({ language: value, rows: '' })} options={every('Every language', languages.some(({ name }) => name === language) || !language ? languages : [{ name: language, count: 0 }, ...languages])} />
        </div>
      </div>
      <div ref={pane} className="pane" aria-busy={waiting} data-sought={!!sought}>
        {waiting && <Loader size={88} />}
        <div className="board">
          {shown.length > 0 ? (
            <table className="ranks shelf" data-sort={sort.key} style={{ '--digits': String(shown[Math.min(room, shown.length) - 1].place).length } as CSSProperties}>
              <caption className="sr">{list.title}, sorted by {sort.title.toLowerCase()}</caption>
              <thead><tr><th scope="col" className="rank">#</th><th scope="col">Project</th><th scope="col" className="crew"><span className="sr">Developers</span></th><th scope="col" className="n value"><Info label={`What ${sort.column} means`}>{[list.says, sort.says].filter(Boolean).join(' ')}</Info>{sort.column}</th></tr></thead>
              <tbody>
                {shown.slice(0, room).map(({ p, place }) => {
                  const [owner, name] = p.name.split('/');
                  return (
                    <tr key={p.name}>
                      <td className="rank">{place}</td>
                      <th scope="row"><Link href={projectPath(p.name, p.late)}><Mark owner={p.owner} name={p.name} size={44} /><span><b>{name}</b>{' '}<small>{owner}</small></span></Link></th>
                      <td className="crew"><Faces people={list.key === 'one' ? p.faces.slice(0, 1) : p.faces} /></td>
                      <td className="n value">{sort.key === 'stars' || sort.key === 'forks' ? compact(sort.of(p)) : num(sort.of(p))}{' '}<small>{NOTE[list.key](p, sort)}</small></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : waiting ? <p className="empty">&nbsp;</p>
            : <p className="empty">No project here matches. <button type="button" onClick={() => set({ language: '', q: '' })}>Clear the filters</button></p>}
          {room < total && shown.length > 0 && <button type="button" className="more" onClick={() => set({ rows: String(room + MORE) })} disabled={!all}>Show {Math.min(MORE, total - room)} more</button>}
        </div>
      </div>
    </div>
  );
}
