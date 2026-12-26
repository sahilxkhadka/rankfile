import { useEffect, useRef } from 'react';

/** Calls back with 1 for the next tab and -1 for the one before, on a clear sideways swipe. */
export function useSwipe<T extends HTMLElement>(onSwipe: (step: 1 | -1) => void) {
  const ref = useRef<T>(null);
  const latest = useRef(onSwipe);
  useEffect(() => { latest.current = onSwipe; });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Sideways drags here are ours. Without this, Chrome also reads them as "go back".
    el.style.touchAction = 'pan-y pinch-zoom';
    let from: Touch | null = null;
    const start = (e: TouchEvent) => {
      const touch = e.touches[0];
      // The edges belong to the phone's own back gesture.
      from = e.touches.length === 1 && touch.clientX > 28 && touch.clientX < innerWidth - 28 ? touch : null;
    };
    const end = (e: TouchEvent) => {
      if (!from) return;
      const [x, y] = [e.changedTouches[0].clientX - from.clientX, e.changedTouches[0].clientY - from.clientY];
      from = null;
      if (Math.abs(x) > 70 && Math.abs(x) > Math.abs(y) * 2.2) latest.current(x < 0 ? 1 : -1);
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchend', end, { passive: true });
    return () => { el.removeEventListener('touchstart', start); el.removeEventListener('touchend', end); };
  }, []);
  return ref;
}
