import { useSyncExternalStore } from 'react';

/** A value shared by components that don't sit near each other. */
export function store<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  const subscribe = (notify: () => void) => { listeners.add(notify); return () => { listeners.delete(notify); }; };
  return {
    get: () => value,
    set(next: T) { value = next; listeners.forEach((notify) => notify()); },
    use: () => useSyncExternalStore(subscribe, () => value, () => initial),
  };
}
