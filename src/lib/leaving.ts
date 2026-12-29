import { useRouter } from 'next/navigation';
import { useEffect, useTransition } from 'react';
import { store } from './store';
import { addressOf, isWhole } from '@/lib/whole';

/** How many links and pickers are waiting for the page they lead to. */
const waiting = store(0);
export const useLeaving = () => waiting.use() > 0;

/** Counts as one of them for as long as `pending` holds. */
export function useWaiting(pending: boolean) {
  useEffect(() => {
    if (!pending) return;
    waiting.set(waiting.get() + 1);
    return () => waiting.set(waiting.get() - 1);
  }, [pending]);
}

/** A whole new page is on its way. The browser may keep this one and bring it back, or the visitor may stop it, so the wait ends by itself. */
export function leave() {
  waiting.set(waiting.get() + 1);
  const stop = new AbortController();
  const stay = () => { stop.abort(); clearTimeout(timer); waiting.set(waiting.get() - 1); };
  const timer = setTimeout(stay, 8000);
  addEventListener('pageshow', stay, { signal: stop.signal });
}

/** Opens a page from code, and counts as waiting until it is there. */
export function useGo() {
  const router = useRouter();
  const [going, start] = useTransition();
  useWaiting(going);
  return (to: string) => {
    if (!isWhole(to)) return start(() => router.push(to));
    leave();
    location.assign(addressOf(to));
  };
}
