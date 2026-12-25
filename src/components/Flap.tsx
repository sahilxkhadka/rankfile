import { useEffect, useRef } from 'react';

const WHEEL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';

/** One line of a split-flap board. Letters turn over one by one whenever the text changes. */
export function Flap({ text, length, right = false, delay = 0 }: { text: string; length: number; right?: boolean; delay?: number }) {
  const row = useRef<HTMLSpanElement>(null);
  const upper = text.toUpperCase();
  const cut = upper.length > length ? `${upper.slice(0, length - 1)}…` : upper;
  const target = right ? cut.padStart(length) : cut.padEnd(length);

  useEffect(() => {
    const cells = [...row.current!.children] as HTMLElement[];
    const letters = [...target];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cells.forEach((cell, i) => { cell.textContent = letters[i]; });
      return;
    }
    const timers: number[] = [];
    let seen = false;
    const run = () => cells.forEach((cell, i) => {
      if (cell.textContent === letters[i]) return;
      const turns = letters[i] === ' ' ? 2 : 3 + ((i * 7 + letters[i].charCodeAt(0)) % 5);
      for (let turn = 0; turn <= turns; turn++) {
        timers.push(window.setTimeout(() => {
          cell.textContent = turn === turns ? letters[i] : WHEEL[(letters[i].charCodeAt(0) + turn * 11 + i) % WHEEL.length];
          cell.animate([{ transform: 'rotateX(-80deg)', filter: 'brightness(.6)' }, { transform: 'none', filter: 'none' }], { duration: 70, easing: 'ease-out' });
        }, delay + i * 22 + turn * 62));
      }
    });
    const watcher = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !seen) { seen = true; run(); } }, { threshold: 0.2 });
    watcher.observe(row.current!);
    return () => { watcher.disconnect(); timers.forEach(clearTimeout); };
  }, [target, delay]);

  // Cells start blank and are written by the effect, so React never fights the animation.
  return <span className="flap" ref={row} aria-hidden="true">{Array.from({ length }, (_, i) => <span key={i}> </span>)}</span>;
}
