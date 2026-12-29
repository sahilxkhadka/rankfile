import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

let back = false;
/** How many of our pages are behind this one. A developer's page starts the count again, so it asks the browser where the visitor came from. */
let depth = typeof document !== 'undefined' && document.referrer.startsWith(`${location.origin}/`) ? 1 : 0;
/** Whether the page before this one was ours. */
export const cameFromHere = () => depth > 0;

/** The page's address, without the slash that static hosts add. */
export const usePath = () => usePathname().replace(/(.)\/$/, '$1');

const never = () => () => {};
/** Unknown addresses all get the same ready-made page, which was built without knowing the address. */
const unknown = typeof document !== 'undefined' && document.title.startsWith('Page not found');
/** The address to light the menu by. It starts out as the ready-made page had it, so React finds the page it expects. */
export function useMenuPath() {
  const path = usePath();
  return useSyncExternalStore(never, () => path, () => (unknown ? '/404' : path));
}

/** Which side a new page arrives from: the right when going deeper, the left when coming back. Nothing on a first visit. */
export function useArrival(path: string) {
  const [now, setNow] = useState<{ path: string; from?: 'left' | 'right' }>({ path });
  if (now.path !== path) setNow({ path, from: back ? 'left' : 'right' });

  const last = useRef(path);
  useEffect(() => {
    if (last.current === path) return;
    last.current = path;
    depth = Math.max(0, depth + (back ? -1 : 1));
    back = false;
  }, [path]);
  useEffect(() => {
    const pop = () => { back = true; };
    addEventListener('popstate', pop);
    return () => removeEventListener('popstate', pop);
  }, []);
  return now.path === path ? now.from : undefined;
}
