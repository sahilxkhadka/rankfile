import { useRouter } from 'next/navigation';
import { useEffect, useTransition } from 'react';
import { store } from './store';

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

/** Opens a page from code, and counts as waiting until it is there. */
export function useGo() {
  const router = useRouter();
  const [going, start] = useTransition();
  useWaiting(going);
  return (to: string) => start(() => router.push(to));
}
