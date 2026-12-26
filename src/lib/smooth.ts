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
/** Holds the page still behind a dialog. */
export function holdPage() { lenis?.stop(); return () => lenis?.start(); }
export const toTop = () => (lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: still() ? 'instant' : 'smooth' }));
