'use client';
import { ArrowLeftIcon, ArrowLeftRightIcon, ChartNoAxesColumnIcon, HouseIcon, MoonIcon, SearchIcon, SunIcon, type LucideIcon } from 'lucide-react';
import * as m from 'motion/react-m';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Link } from '@/components/Link';
import { Button } from '@/components/ui/button';
import { openSearch } from '@/features/search/open';
import { toTop } from '@/lib/smooth';
import { cameFromHere, usePath } from './travel';

type Place = { to: string; label: string; icon: LucideIcon };
const HOME: Place = { to: '/', label: 'Home', icon: HouseIcon };
const PLACES: Place[] = [
  { to: '/rankings', label: 'Rankings', icon: ChartNoAxesColumnIcon },
  { to: '/compare', label: 'Compare', icon: ArrowLeftRightIcon },
];
const MAIN = [...PLACES, { to: '/how', label: 'How it works' }];

export function Nav() {
  const path = usePath();
  // A country is a ranking and a developer is reached through one, so Rankings stays lit there.
  const lit = (to: string) => path === to || (to === '/rankings' && /^\/(country|dev)\//.test(path));
  const state = (to: string) => ({ className: lit(to) ? 'active' : undefined, 'aria-current': path === to ? ('page' as const) : undefined });
  return (
    <>
      <header className="nav">
        <Back path={path} />
        <Link href="/" className="brand" aria-label="Wander GitRank, home">
          <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#ffc61a" /><path d="M6 11l4.2 12L16 11l5.8 12L26 11" fill="none" stroke="#0f1c24" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>Wander GitRank</span>
        </Link>
        <nav aria-label="Main">
          {MAIN.map(({ to, label }) => <Link key={to} href={to} {...state(to)}>{label}{lit(to) && <m.i layoutId="here" className="here" />}</Link>)}
        </nav>
        <Button variant="secondary" size="sm" className="min-w-52 justify-start max-[1080px]:min-w-0 max-[860px]:hidden font-semibold hover:translate-y-0 hover:bg-accent hover:text-accent-foreground hover:shadow-none" onClick={openSearch}><SearchIcon />Search<kbd>/</kbd></Button>
        <Theme />
      </header>

      {/* On phones the same places sit within reach of a thumb. */}
      <nav className="tabs" aria-label="Main, bottom">
        {[HOME, ...PLACES].map(({ to, label, icon: Icon }) => (
          <Link key={to} href={to} {...state(to)} onClick={(e) => { if (path === to) { e.preventDefault(); toTop(); } }}>
            <span>{lit(to) && <m.i layoutId="tab" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}<Icon size={21} aria-hidden="true" /></span>{label}
          </Link>
        ))}
        <button onClick={openSearch}><span><SearchIcon size={21} aria-hidden="true" /></span>Search</button>
      </nav>
    </>
  );
}

/** Colours the browser's own bar like the page. */
const tint = () => document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--sky')));

function Theme() {
  useEffect(tint, []);
  const flip = () => {
    const next = document.documentElement.dataset.theme === 'night' ? 'day' : 'night';
    const apply = () => { document.documentElement.dataset.theme = next; tint(); };
    try { localStorage.setItem('theme', next); } catch { /* private mode */ }
    if (document.startViewTransition) document.startViewTransition(apply); else apply();
  };
  return <Button variant="ghost" size="icon" onClick={flip} aria-label="Switch between day and night" title="Switch between day and night"><MoonIcon className="dark:hidden" /><SunIcon className="hidden dark:block" /></Button>;
}

/** On phones, pages below the main ones get a way back, and their name once the heading has scrolled away. */
function Back({ path }: { path: string }) {
  const router = useRouter();
  const [name, setName] = useState('');
  useEffect(() => {
    const look = () => setName(scrollY > 130 ? document.querySelector('h1')?.textContent?.trim() ?? '' : '');
    look();
    addEventListener('scroll', look, { passive: true });
    return () => removeEventListener('scroll', look);
  }, [path]);
  if (path === '/' || PLACES.some(({ to }) => to === path)) return null;
  const [, kind, slug] = path.split('/');
  const up = kind === 'dev' ? `/country/${slug}` : kind === 'country' ? '/rankings' : '/';
  return (
    <div className="appbar">
      <Button variant="ghost" size="icon" aria-label="Back" onClick={() => (cameFromHere() ? router.back() : router.replace(up))}><ArrowLeftIcon className="size-6" /></Button>
      <button className="here-name" data-shown={!!name} tabIndex={name ? 0 : -1} onClick={toTop}>{name}</button>
    </div>
  );
}
