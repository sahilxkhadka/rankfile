import { useCallback, useMemo, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  addEventListener('popstate', notify);
  return () => { listeners.delete(notify); removeEventListener('popstate', notify); };
};

/**
 * The part of the address after "?", as state that can be shared by sending the link.
 * Pages are built ahead without one, so the first paint shows the plain page and the query follows.
 */
export function useQuery() {
  const search = useSyncExternalStore(subscribe, () => location.search, () => '');
  const query = useMemo(() => new URLSearchParams(search), [search]);
  const change = useCallback((next: Record<string, string>) => {
    const params = new URLSearchParams(location.search);
    for (const [key, value] of Object.entries(next)) if (value) params.set(key, value); else params.delete(key);
    history.replaceState(null, '', params.size ? `?${params}` : location.pathname);
    listeners.forEach((notify) => notify());
  }, []);
  return [query, change] as const;
}
