import { useCallback, useSyncExternalStore } from 'react';

function useMedia(query: string) {
  const subscribe = useCallback((notify: () => void) => { const m = matchMedia(query); m.addEventListener('change', notify); return () => m.removeEventListener('change', notify); }, [query]);
  return useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => false);
}

/** The width where the tab bar replaces the menu, as in the styles. */
export const usePhone = () => useMedia('(max-width: 860px)');
export const hovers = () => matchMedia('(hover: hover)').matches;
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
