import type Lenis from 'lenis';
import { still } from './media';

let lenis: Lenis | undefined;

/** Smooths a mouse wheel. A finger already scrolls smoothly, so touch screens never download this. */
export function smoothWheel() {
  if (still() || matchMedia('(pointer: coarse)').matches) return;
  let gone = false;
  void import('lenis').then(({ default: Scroller }) => { if (!gone) lenis = new Scroller({ lerp: 0.12, autoRaf: true }); });
  return () => { gone = true; lenis?.destroy(); lenis = undefined; };
}
let holds = 0;
/** Holds the page still behind a dialog or while the next page is on its way, with its scrollbar in place. */
export function holdPage() {
  const block = (e: WheelEvent) => { if (!(e.target as Element).closest('[role="dialog"]')) e.preventDefault(); };
  if (holds++ === 0) lenis?.stop();
  addEventListener('wheel', block, { passive: false });
  return () => { if (--holds === 0) lenis?.start(); removeEventListener('wheel', block); };
}
export const toTop = () => (lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: still() ? 'instant' : 'smooth' }));
