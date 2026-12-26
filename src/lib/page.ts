import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { scroller } from './scroll';

let title = '';
const listeners = new Set<() => void>();
const subscribe = (notify: () => void) => { listeners.add(notify); return () => { listeners.delete(notify); }; };

/** Names the page, for the browser tab and the phone's app bar. */
export function usePage(name: string) {
  useEffect(() => {
    title = name;
    document.title = name ? `${name} | Wander GitRank` : 'Wander GitRank: where do you rank on GitHub?';
    listeners.forEach((notify) => notify());
  }, [name]);
}
export const usePageName = () => useSyncExternalStore(subscribe, () => title);

const spots = new Map<string, number>();
const kept = new Map<string, unknown>();

/** Opens a new page at the top, and goes back to where the visitor was. */
export function useScrollMemory() {
  const { key, pathname, hash } = useLocation();
  const type = useNavigationType();
  const spot = key + pathname;
  const here = useRef({ spot, pathname });

  useEffect(() => {
    history.scrollRestoration = 'manual';
    const note = () => spots.set(here.current.spot, scrollY);
    addEventListener('scroll', note, { passive: true });
    return () => removeEventListener('scroll', note);
  }, []);

  useLayoutEffect(() => {
    const same = here.current.pathname === pathname;
    here.current = { spot, pathname };
    // A filter changed the address, not the page.
    if (same && type !== 'POP') { spots.set(spot, scrollY); return; }
    if (hash) return;
    const goal = type === 'POP' ? spots.get(spot) ?? 0 : 0;
    const jump = () => { scroller.current?.scrollTo(goal, { immediate: true, force: true }); scrollTo(0, goal); };
    jump();
    if (!goal) return;
    // The page may still be growing, so try again until it is tall enough.
    let tries = 40;
    const again = setInterval(() => {
      if (Math.abs(scrollY - goal) < 2 || !tries--) clearInterval(again); else jump();
    }, 25);
    const stop = () => clearInterval(again);
    for (const event of ['wheel', 'touchstart']) addEventListener(event, stop, { once: true, passive: true });
    return stop;
  }, [spot, pathname, hash, type]);
}

/** State that survives leaving the page and coming back to it. */
export function useKept<T>(name: string, initial: T) {
  const { key, pathname } = useLocation();
  const id = key + pathname + name;
  const [value, set] = useState<T>(() => (kept.has(id) ? (kept.get(id) as T) : initial));
  useEffect(() => { kept.set(id, value); }, [id, value]);
  return [value, set] as const;
}
