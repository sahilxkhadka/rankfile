import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { store } from './store';

/** The pages that links and pickers are waiting for, the one asked for last at the end. */
const headings = store<string[]>([]);
/** The address of the page that is on its way, written like the current one's, or nothing. */
export const useHeading = () => headings.use().at(-1);

/** Says where the visitor is going for as long as `pending` holds. */
export function useWaiting(pending: boolean, to: string) {
  useEffect(() => {
    if (!pending) return;
    const path = to.replace(/[?#].*/, '').replace(/(.)\/$/, '$1');
    headings.set([...headings.get(), path]);
    return () => {
      const all = headings.get();
      headings.set(all.toSpliced(all.indexOf(path), 1));
    };
  }, [pending, to]);
}

/** Opens a page from code, and counts as waiting until it is there. */
export function useGo() {
  const router = useRouter();
  const [to, setTo] = useState('');
  const [going, start] = useTransition();
  useWaiting(going, to);
  return (next: string) => { setTo(next); start(() => router.push(next)); };
}
