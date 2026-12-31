'use client';
import { ArrowLeftIcon, ArrowLeftRightIcon, ChartNoAxesColumnIcon, FolderGit2Icon, HouseIcon, SearchIcon, type LucideIcon } from 'lucide-react';
import * as m from 'motion/react-m';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Link } from '@/components/Link';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { openSearch } from '@/features/search/open';
import { useHeading } from '@/lib/leaving';
import { toTop } from '@/lib/smooth';
import { Theme } from './Theme';
import { cameFromHere, useMenuPath } from './travel';

type Place = { to: string; label: string; icon: LucideIcon };
const HOME: Place = { to: '/', label: 'Home', icon: HouseIcon };
const PLACES: Place[] = [
  { to: '/rankings', label: 'Rankings', icon: ChartNoAxesColumnIcon },
  { to: '/projects', label: 'Projects', icon: FolderGit2Icon },
  { to: '/compare', label: 'Compare', icon: ArrowLeftRightIcon },
];
const MAIN = [...PLACES, { to: '/guides', label: 'Guides' }];

export function Nav() {
  // A page counts as open from the moment it is asked for.
  const here = useMenuPath();
  const heading = useHeading();
  const path = heading ?? here;
  // A country or a language is a ranking and a developer is reached through one, so Rankings stays lit there. How it works is a guide too.
  const lit = (to: string) => path === to || (to === '/rankings' && /^\/(country|language|dev)(\/|$)/.test(path)) || (to === '/projects' && path.startsWith('/project/')) || (to === '/guides' && /^\/(guides\/|how$)/.test(path));
  const state = (to: string) => ({ className: lit(to) ? 'active' : undefined, 'aria-current': path === to ? ('page' as const) : undefined });
  return (
    <>
      <header className="nav">
        <Back path={path} coming={heading !== undefined} />
        <Link href="/" className="brand" aria-label="Rankfile, home">
          <Logo />
          <span>Rankfile</span>
        </Link>
        <nav aria-label="Main">
          {MAIN.map(({ to, label }) => <Link key={to} href={to} soon {...state(to)}>{label}{lit(to) && <m.i layoutId="here" className="here" />}</Link>)}
        </nav>
        <div className="flex gap-2">
          <Button variant="secondary" size="round" className="max-[860px]:hidden" onClick={() => openSearch()} aria-label="Search" title="Search (press /)"><SearchIcon /></Button>
          <Theme />
        </div>
      </header>

      {/* On phones the same places sit within reach of a thumb. */}
      <nav className="tabs" aria-label="Main, bottom">
        {[HOME, ...PLACES].map(({ to, label, icon: Icon }) => (
          <Link key={to} href={to} soon {...state(to)} onClick={(e) => { if (path !== to) return; e.preventDefault(); if (!heading) toTop(); }}>
            <span>{lit(to) && <m.i layoutId="tab" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}<Icon size={21} aria-hidden="true" /></span>{label}
          </Link>
        ))}
        <button onClick={() => openSearch()}><span><SearchIcon size={21} aria-hidden="true" /></span>Search</button>
      </nav>
    </>
  );
}

/** A heading as it is seen, without the words that only screen readers get. */
const nameOf = (heading: Element | null) => [...(heading?.childNodes ?? [])].filter((part) => !(part instanceof Element && part.matches('.sr'))).map((part) => part.textContent).join('').trim();

/** On phones, pages below the main ones get a way back, and their name once the heading has scrolled away. */
function Back({ path, coming }: { path: string; coming: boolean }) {
  const router = useRouter();
  const [name, setName] = useState('');
  useEffect(() => {
    const look = () => setName(!coming && scrollY > 130 ? nameOf(document.querySelector('h1')) : '');
    look();
    addEventListener('scroll', look, { passive: true });
    return () => removeEventListener('scroll', look);
  }, [path, coming]);
  if (path === '/' || PLACES.some(({ to }) => to === path)) return null;
  const [, kind, slug, topic] = path.split('/');
  // Someone without a page of their own is named after the "?" instead.
  const up = () => (kind === 'project' ? '/projects' : kind === 'dev' ? `/country/${slug || new URLSearchParams(location.search).get('of')?.split('/')[0]}` : topic ? `/country/${slug}` : kind === 'country' || kind === 'language' ? '/rankings' : slug || kind === 'how' ? '/guides' : '/');
  const back = () => {
    // The page that was just asked for isn't open yet, so going back means staying.
    if (coming) router.replace(location.pathname.slice(process.env.BASE_PATH!.length) + location.search, { scroll: false });
    else if (cameFromHere()) router.back();
    else router.replace(up());
  };
  return (
    <div className="appbar">
      <Button variant="ghost" size="icon" aria-label="Back" onClick={back}><ArrowLeftIcon className="size-6" /></Button>
      <button className="here-name" data-shown={!!name} tabIndex={name ? 0 : -1} onClick={toTop}>{name}</button>
    </div>
  );
}
