'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Face } from '@/components/Face';
import { Flag } from '@/components/Flag';
import { Link } from '@/components/Link';
import { Loader } from '@/components/Loader';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Drawer, DrawerContent, DrawerTitle } from '@/components/ui/drawer';
import { plain, useDebounced } from '@/lib/debounce';
import { useGo } from '@/lib/leaving';
import { loadSearch } from '@/lib/load';
import { usePhone } from '@/lib/media';
import { holdPage } from '@/lib/smooth';
import { devPath } from '@/lib/site';
import type { SearchIndex } from '@/lib/types';
import { recents, remember, type Recent } from './recent';

type Props = { open: boolean; onClose: () => void; /** What the box starts with. */ start?: string; /** "country/login" of whoever was picked. */ onPick?: (id: string) => void };

/** Finds a developer or a country. With `onPick` it only offers developers and hands the choice back. */
export function Search({ open, start, onClose, onPick }: Props) {
  const phone = usePhone();
  const input = useRef<HTMLInputElement>(null);
  const title = onPick ? 'Pick a developer' : 'Find a developer or country';
  // Asked for here, because the list below is gone once the search has closed.
  const go = useGo();
  useEffect(() => (open ? holdPage() : undefined), [open]);
  const body = <Finder input={input} start={start} onClose={onClose} onPick={onPick} onGo={go} />;
  const change = (next: boolean) => { if (!next) onClose(); };
  return phone ? (
    <Drawer open={open} onOpenChange={change}><DrawerContent className="h-[calc(100dvh-3.5rem)]" initialFocus={input}><DrawerTitle className="sr-only">{title}</DrawerTitle>{body}</DrawerContent></Drawer>
  ) : (
    <Dialog open={open} onOpenChange={change}><DialogContent initialFocus={input}><DialogTitle className="sr-only">{title}</DialogTitle>{body}</DialogContent></Dialog>
  );
}

const NONE: SearchIndex = { countries: [], people: [] };

function Finder({ input, start = '', onClose, onPick, onGo }: Omit<Props, 'open'> & { input: React.RefObject<HTMLInputElement | null>; onGo: (to: string) => void }) {
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [text, setText] = useState(start);
  const [recent] = useState(recents);
  const { settled, waiting, settle } = useDebounced(text);
  const q = plain(settled);
  useEffect(() => { loadSearch().then(setIndex, () => setFailed(true)); }, []);

  const { countries, people } = index ?? NONE;
  const places = useMemo(() => countries.map(([slug, name, iso, ranked, developers]) => ({ slug, name, iso, ranked, developers })), [countries]);

  const foundPeople = useMemo<Recent[]>(() => (q || onPick ? people : [])
    .filter(([login, name]) => login.toLowerCase().includes(q) || name.toLowerCase().includes(q))
    .sort((a, b) => Number(b[0].toLowerCase().startsWith(q)) - Number(a[0].toLowerCase().startsWith(q)))
    .slice(0, 20)
    .map(([login, name, at, id, late]) => ({ key: `${places[at].slug}/${login}`, to: devPath(places[at].slug, { login, late: !!late }), title: login, note: [name, places[at].name].filter(Boolean).join(', '), id })), [q, people, places, onPick]);
  const foundPlaces = useMemo<Recent[]>(() => {
    if (onPick) return [];
    const known = q ? places.filter((c) => c.name.toLowerCase().includes(q)) : [...places].sort((a, b) => b.developers - a.developers);
    return known.slice(0, q ? 4 : 6).map((c) => ({ key: c.slug, to: `/country/${c.slug}`, title: c.name, note: `${c.ranked} ranked`, iso: c.iso }));
  }, [q, places, onPick]);

  const pick = (hit: Recent) => {
    onClose();
    if (onPick) return onPick(hit.key);
    remember(hit);
    onGo(hit.to);
  };
  // Enter pressed before the results for what was typed are here takes the first of them once they are.
  const hurry = useRef(false);
  const early = (e: React.KeyboardEvent) => {
    hurry.current = false;
    if (e.key !== 'Enter' || !text || (index && !waiting)) return;
    e.preventDefault();
    e.stopPropagation();
    hurry.current = true;
    settle();
  };
  useEffect(() => {
    if (!hurry.current || !index || waiting) return;
    hurry.current = false;
    const first = foundPlaces[0] ?? foundPeople[0];
    if (first) pick(first);
  });
  // The first result is the one that Enter takes. The results come a moment after the typing, which is too late for the menu to notice by itself.
  const [placesTitle, peopleTitle] = [q ? 'Countries' : 'Popular countries', 'Developers'];
  const [at, setAt] = useState('');
  useEffect(() => { setAt(q ? (foundPlaces[0] ? `${placesTitle} ${foundPlaces[0].key}` : foundPeople[0] ? `${peopleTitle} ${foundPeople[0].key}` : '') : ''); }, [q, foundPlaces, foundPeople, placesTitle, peopleTitle]);
  const group = (heading: string, hits: Recent[]) => hits.length > 0 && (
    <CommandGroup heading={heading}>
      {hits.map((hit) => (
        <CommandItem key={hit.key} value={`${heading} ${hit.key}`} onSelect={() => pick(hit)}>
          {hit.id ? <Face id={hit.id} login={hit.title} size={36} /> : <Flag iso={hit.iso!} className="w-9 text-center text-2xl" />}
          <span className="grid min-w-0 leading-tight"><b className="truncate">{hit.title}</b><span className="truncate text-[0.92rem] text-muted-foreground group-active/command-item:text-inherit pointer-fine:group-data-selected/command-item:text-inherit">{hit.note}</span></span>
        </CommandItem>
      ))}
    </CommandGroup>
  );

  return (
    <Command shouldFilter={false} value={at} onValueChange={setAt} loop label="Search">
      <CommandInput ref={input} busy={waiting || (!index && !failed)} value={text} onValueChange={setText} onKeyDownCapture={early} placeholder={onPick ? 'GitHub username' : 'Username or country'} autoCapitalize="none" enterKeyHint="go">
        <Button variant="ghost" onClick={onClose}>Close</Button>
      </CommandInput>
      <CommandList className="max-md:max-h-none max-md:flex-1">
        {!q && !onPick && group('Recent', recent)}
        {group(placesTitle, foundPlaces)}
        {group(peopleTitle, foundPeople)}
        {!index && !failed && <Loader size={72} className="py-10" />}
        {failed ? <CommandEmpty>Search didn't load. Close this and try again.</CommandEmpty>
          : index && q && <CommandEmpty>No one ranked matches “{settled.trim()}”. Rankings start from each country's most-followed developers. <Link href="/how#join" onClick={onClose}>You can add yourself</Link>.</CommandEmpty>}
      </CommandList>
    </Command>
  );
}
