import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Drawer, DrawerContent, DrawerTitle } from '@/components/ui/drawer';
import { flag, load, useIndex, type SearchRow } from '../lib/data';
import { homeCountry } from '../lib/home';
import { usePhone } from '../lib/media';
import { recents, remember, type Recent } from '../lib/recent';
import { scroller } from '../lib/scroll';
import { Face } from './Face';

type Hit = Recent & { row?: SearchRow };
type Props = { open: boolean; onClose: () => void; onPick?: (row: SearchRow) => void };

/** Finds a developer or a country. With `onPick` it only offers developers and hands the choice back. */
export function Search({ open, onClose, onPick }: Props) {
  const phone = usePhone();
  const input = useRef<HTMLInputElement>(null);
  const title = onPick ? 'Pick a developer' : 'Find a developer or country';
  useEffect(() => {
    if (!open) return;
    scroller.current?.stop();
    return () => scroller.current?.start();
  }, [open]);
  const body = <Finder input={input} onClose={onClose} onPick={onPick} />;
  const change = (next: boolean) => { if (!next) onClose(); };
  return phone ? (
    <Drawer open={open} onOpenChange={change}><DrawerContent className="h-[calc(100dvh-3.5rem)]" initialFocus={input}><DrawerTitle className="sr-only">{title}</DrawerTitle>{body}</DrawerContent></Drawer>
  ) : (
    <Dialog open={open} onOpenChange={change}><DialogContent initialFocus={input}><DialogTitle className="sr-only">{title}</DialogTitle>{body}</DialogContent></Dialog>
  );
}

function Finder({ input, onClose, onPick }: Omit<Props, 'open'> & { input: React.RefObject<HTMLInputElement | null> }) {
  const { countries } = useIndex();
  const [rows, setRows] = useState<SearchRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [text, setText] = useState('');
  const [recent] = useState(recents);
  const go = useNavigate();
  const q = text.trim().toLowerCase().replace(/^@/, '');

  useEffect(() => { load<SearchRow[]>('search').then(setRows, () => setFailed(true)); }, []);

  const names = useMemo(() => new Map(countries.map((c) => [c.slug, c.name])), [countries]);
  const people = useMemo<Hit[]>(() => (q || onPick ? rows ?? [] : [])
    .filter(([login, name]) => login.toLowerCase().includes(q) || name.toLowerCase().includes(q))
    .sort((a, b) => Number(b[0].toLowerCase().startsWith(q)) - Number(a[0].toLowerCase().startsWith(q)))
    .slice(0, 20)
    .map((row) => ({ key: row[0], to: `/dev/${row[2]}/${row[0]}`, title: row[0], note: [row[1], names.get(row[2])].filter(Boolean).join(', '), id: row[3], row })), [q, rows, names, onPick]);
  const places = useMemo<Hit[]>(() => {
    if (onPick) return [];
    const home = homeCountry(countries);
    const known = q ? countries.filter((c) => c.name.toLowerCase().includes(q)) : [...countries].sort((a, b) => Number(b === home) - Number(a === home) || b.developers - a.developers);
    return known.slice(0, q ? 4 : 6).map((c) => ({ key: c.slug, to: `/country/${c.slug}`, title: c.name, note: `${c.ranked} ranked`, iso: c.iso }));
  }, [q, countries, onPick]);

  const pick = (hit: Hit) => {
    onClose();
    if (onPick && hit.row) return onPick(hit.row);
    remember(hit);
    go(hit.to);
  };
  const group = (heading: string, hits: Hit[]) => hits.length > 0 && (
    <CommandGroup heading={heading}>
      {hits.map((hit) => (
        <CommandItem key={hit.key} value={`${heading} ${hit.key}`} onSelect={() => pick(hit)}>
          {hit.id ? <Face id={hit.id} login={hit.title} size={36} /> : <span className="flag w-9 text-center text-2xl">{flag(hit.iso!)}</span>}
          <span className="grid min-w-0 leading-tight"><b className="truncate">{hit.title}</b><span className="truncate text-[0.92rem] text-muted-foreground group-active/command-item:text-inherit pointer-fine:group-data-selected/command-item:text-inherit">{hit.note}</span></span>
        </CommandItem>
      ))}
    </CommandGroup>
  );

  return (
    <Command shouldFilter={false} loop label="Search">
      <CommandInput ref={input} value={text} onValueChange={setText} placeholder={onPick ? 'GitHub username' : 'Username or country'} autoCapitalize="none" enterKeyHint="go">
        <Button variant="ghost" size="sm" onClick={onClose}>Close</Button>
      </CommandInput>
      <CommandList className="max-md:max-h-none max-md:flex-1">
        {!q && !onPick && group('Recent', recent)}
        {group(q ? 'Countries' : 'Popular countries', places)}
        {group('Developers', people)}
        {failed ? <CommandEmpty>Search didn't load. Close this and try again.</CommandEmpty>
          : rows && q && <CommandEmpty>No one ranked matches “{text}”. Rankings start from each country's most-followed developers. <Link to="/how#join" onClick={onClose}>You can add yourself</Link>.</CommandEmpty>}
      </CommandList>
    </Command>
  );
}
