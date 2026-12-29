import { useEffect, useState } from 'react';

/** How long typing has to pause before a search runs. */
const PAUSE = 250;

/** What was typed, once the typing pauses, and whether that is still to come. Emptying the box counts at once. */
export function useDebounced(text: string) {
  const [settled, setSettled] = useState(text);
  useEffect(() => {
    if (text === settled) return;
    const timer = setTimeout(() => setSettled(text), text ? PAUSE : 0);
    return () => clearTimeout(timer);
  }, [text, settled]);
  return { settled, waiting: text !== settled, settle: () => setSettled(text) };
}

/** How every search reads what was typed. */
export const plain = (text: string) => text.trim().toLowerCase().replace(/^@/, '');
