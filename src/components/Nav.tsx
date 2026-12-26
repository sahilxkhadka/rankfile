import { ArrowLeftIcon, ArrowLeftRightIcon, ChartNoAxesColumnIcon, FlagIcon, HouseIcon, MoonIcon, SearchIcon, type LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { usePageName } from '../lib/page';
import { scroller } from '../lib/scroll';

type Place = { to: string; label: string; icon: LucideIcon };
const HOME: Place = { to: '/', label: 'Home', icon: HouseIcon };
const PLACES: Place[] = [
  { to: '/rankings', label: 'Rankings', icon: ChartNoAxesColumnIcon },
  { to: '/countries', label: 'Countries', icon: FlagIcon },
  { to: '/compare', label: 'Compare', icon: ArrowLeftRightIcon },
];

export function Nav({ onSearch }: { onSearch: () => void }) {
  const { pathname } = useLocation();
  // A country or a developer is reached through Countries, so that entry stays lit there.
  const lit = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to) || (to === '/countries' && /^\/(country|dev)\//.test(pathname)));
  const flip = () => {
    const next = /night|dark/.test(document.documentElement.dataset.theme ?? '') ? 'day' : 'night';
    const apply = () => {
      document.documentElement.dataset.theme = next;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--sky'));
    };
    try { localStorage.setItem('theme', next); } catch { /* private mode */ }
    if (document.startViewTransition) document.startViewTransition(apply); else apply();
  };

  return (
    <>
      <header className="nav">
        <Back />
        <Link to="/" className="brand" aria-label="Wander GitRank, home">
          <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#ffc61a" /><path d="M6 11l4.2 12L16 11l5.8 12L26 11" fill="none" stroke="#0f1c24" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>Wander GitRank</span>
        </Link>
        <nav aria-label="Main">
          {[...PLACES, { to: '/how', label: 'How it works' }].map(({ to, label }) => (
            <NavLink key={to} to={to} className={lit(to) ? 'active' : ''}>{label}{lit(to) && <motion.i layoutId="here" className="here" />}</NavLink>
          ))}
        </nav>
        <Button variant="secondary" size="sm" className="min-w-52 justify-start max-[1080px]:min-w-0 max-[860px]:hidden font-semibold hover:translate-y-0 hover:bg-accent hover:text-accent-foreground hover:shadow-none" onClick={onSearch}><SearchIcon />Search<kbd>/</kbd></Button>
        <Button variant="ghost" size="icon" onClick={flip} aria-label="Switch between day and night" title="Switch between day and night"><MoonIcon /></Button>
      </header>

      {/* On phones the same places sit within reach of a thumb. */}
      <nav className="tabs" aria-label="Main, bottom">
        {[HOME, ...PLACES].map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={lit(to) ? 'active' : ''} onClick={(e) => { if (pathname === to) { e.preventDefault(); toTop(); } }}>
            <span>{lit(to) && <motion.i layoutId="tab" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}<Icon size={21} aria-hidden="true" /></span>{label}
          </NavLink>
        ))}
        <button onClick={onSearch}><span><SearchIcon size={21} aria-hidden="true" /></span>Search</button>
      </nav>
    </>
  );
}

const toTop = () => (scroller.current ? scroller.current.scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' }));

/** On phones, pages below the four main ones get a way back, and their name once the heading has scrolled away. */
function Back() {
  const { pathname } = useLocation();
  const go = useNavigate();
  const name = usePageName();
  const [past, setPast] = useState(false);
  useEffect(() => {
    const look = () => setPast(scrollY > 130);
    look();
    addEventListener('scroll', look, { passive: true });
    return () => removeEventListener('scroll', look);
  }, []);
  if (pathname === '/' || PLACES.some(({ to }) => to === pathname)) return null;
  const [, kind, slug] = pathname.split('/');
  const up = kind === 'dev' ? `/country/${slug}` : kind === 'country' ? '/countries' : '/';
  return (
    <div className="appbar">
      <Button variant="ghost" size="icon" aria-label="Back" onClick={() => (history.state?.idx > 0 ? go(-1) : go(up, { replace: true }))}><ArrowLeftIcon className="size-6" /></Button>
      <button className="here-name" data-shown={past} tabIndex={past ? 0 : -1} onClick={toTop}>{name}</button>
    </div>
  );
}
