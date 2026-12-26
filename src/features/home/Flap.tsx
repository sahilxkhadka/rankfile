'use client';
import { useEffect, useRef, useState } from 'react';
import { still } from '@/lib/media';

const WHEEL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';

/** One line of a split-flap board. Letters turn over one by one whenever the text changes. */
export function Flap({ text, length, right = false, delay = 0 }: { text: string; length: number; right?: boolean; delay?: number }) {
  const row = useRef<HTMLSpanElement>(null);
  const upper = text.toUpperCase();
  const cut = upper.length > length ? `${upper.slice(0, length - 1)}…` : upper;
  const target = right ? cut.padStart(length) : cut.padEnd(length);
  // The first text is part of the page. After that the effect writes the cells, so React never fights the animation.
  const [first] = useState(target);

  useEffect(() => {
    const cells = [...row.current!.children] as HTMLElement[];
    const letters = [...target];
    if (still()) {
      cells.forEach((cell, i) => { cell.textContent = letters[i]; });
      return;
    }
    const timers: number[] = [];
    let seen = false;
    const run = () => cells.forEach((cell, i) => {
      if (cell.textContent === letters[i] && letters[i] === ' ') return;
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

  return <span className="flap" ref={row} aria-hidden="true">{[...first].map((letter, i) => <span key={i}>{letter}</span>)}</span>;
}
