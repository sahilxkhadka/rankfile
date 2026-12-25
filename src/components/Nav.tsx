import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { wander } from '../lib/wander';

const links = [['/board', 'Board'], ['/countries', 'Countries'], ['/duel', 'Duel'], ['/method', 'Method']];

export function Nav({ onSearch }: { onSearch: () => void }) {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const go = useNavigate();
  useMotionValueEvent(scrollY, 'change', (y) => { const before = scrollY.getPrevious() ?? 0; if (Math.abs(y - before) > 2) setHidden(y > before && y > 200); });

  const flip = () => {
    const next = /night|dark/.test(document.documentElement.dataset.theme ?? '') ? 'day' : 'night';
    const apply = () => { document.documentElement.dataset.theme = next; };
    try { localStorage.setItem('theme', next); } catch { /* private mode */ }
    if (document.startViewTransition) document.startViewTransition(apply); else apply();
  };

  return (
    <motion.header className="nav" animate={{ y: hidden ? '-190%' : 0 }} transition={{ type: 'spring', stiffness: 300, damping: 34 }} onFocus={() => setHidden(false)}>
      <Link to="/" className="brand" aria-label="Wander GitRank, home">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#ffc61a" /><path d="M6 11l4.2 12L16 11l5.8 12L26 11" fill="none" stroke="#0f1c24" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span>Wander GitRank</span>
      </Link>
      <nav aria-label="Main">
        {links.map(([to, label]) => (
          <NavLink key={to} to={to}>
            {({ isActive }) => <>{label}{isActive && <motion.i layoutId="here" className="here" />}</>}
          </NavLink>
        ))}
      </nav>
      <div className="tools">
        <button className="tool labelled" onClick={onSearch}><Icon d="M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14M16.2 16.2 21 21" /><span>Find someone</span></button>
        <button className="tool" disabled={busy} aria-label="Wander to a random developer" title="Wander to a random developer"
          onClick={async () => { setBusy(true); try { go(await wander()); } finally { setBusy(false); } }}>
          <Icon d="M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c1.7 0 2.9-1.2 3.9-2.8M13.6 9.8C14.6 8.2 15.8 7 17.5 7H21M18 4l3 3-3 3M18 14l3 3-3 3" />
        </button>
        <button className="tool" onClick={flip} aria-label="Switch between day and night" title="Switch between day and night"><Icon d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9" /></button>
      </div>
    </motion.header>
  );
}

export const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
