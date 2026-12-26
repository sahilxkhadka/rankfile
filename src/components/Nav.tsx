import { motion } from 'motion/react';
import { Link, NavLink, useLocation } from 'react-router';

const links = [
  { to: '/rankings', label: 'Rankings', icon: 'M5 20v-7M12 20V4M19 20v-10' },
  { to: '/countries', label: 'Countries', icon: 'M5 21V4M5 5c5-3 8 3 14 0v9c-6 3-9-3-14 0' },
  { to: '/compare', label: 'Compare', icon: 'M8 4v16M8 4 4 8M8 4l4 4M16 20V4M16 20l4-4M16 20l-4-4' },
];
const SEARCH = 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14M16.2 16.2 21 21';

export function Nav({ onSearch }: { onSearch: () => void }) {
  const { pathname } = useLocation();
  // A country or a developer is reached through Countries, so that entry stays lit there.
  const lit = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to) || (to === '/countries' && /^\/(country|dev)\//.test(pathname)));
  const flip = () => {
    const next = /night|dark/.test(document.documentElement.dataset.theme ?? '') ? 'day' : 'night';
    const apply = () => { document.documentElement.dataset.theme = next; };
    try { localStorage.setItem('theme', next); } catch { /* private mode */ }
    if (document.startViewTransition) document.startViewTransition(apply); else apply();
  };

  return (
    <>
      <header className="nav">
        <Link to="/" className="brand" aria-label="Wander GitRank, home">
          <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#ffc61a" /><path d="M6 11l4.2 12L16 11l5.8 12L26 11" fill="none" stroke="#0f1c24" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>Wander GitRank</span>
        </Link>
        <nav aria-label="Main">
          {[...links, { to: '/how', label: 'How it works' }].map(({ to, label }) => (
            <NavLink key={to} to={to} className={lit(to) ? 'active' : ''}>{label}{lit(to) && <motion.i layoutId="here" className="here" />}</NavLink>
          ))}
        </nav>
        <button className="tool search" onClick={onSearch}><Icon d={SEARCH} /><span>Search</span><kbd>/</kbd></button>
        <button className="tool" onClick={flip} aria-label="Switch between day and night" title="Switch between day and night"><Icon d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9" /></button>
      </header>

      {/* On phones the same places sit within reach of a thumb. */}
      <nav className="tabs" aria-label="Main, bottom">
        {[{ to: '/', label: 'Home', icon: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z' }, ...links].map(({ to, label, icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={lit(to) ? 'active' : ''}>
            <span>{lit(to) && <motion.i layoutId="tab" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}<Icon d={icon} /></span>{label}
          </NavLink>
        ))}
        <button onClick={onSearch}><span><Icon d={SEARCH} /></span>Search</button>
      </nav>
    </>
  );
}

export const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
export const SearchIcon = () => <Icon d={SEARCH} />;
