import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Scroll-driven motion, by name. A `Scene` picks one and downloads this file once its page is on screen. */
const plays = {
  /** The first screen lifts away like a page. */
  lift(root: HTMLElement) {
    if (matchMedia('(min-width: 1181px)').matches) gsap.to(root, { borderBottomLeftRadius: 90, borderBottomRightRadius: 90, scaleX: 0.95, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.4 } });
  },
  /** The contribution graph fills up week by week. */
  commit(root: HTMLElement) {
    const squares = gsap.utils.toArray<HTMLElement>('.squares a', root).filter((square) => square.offsetWidth);
    gsap.from(squares, { '--fill': 0, duration: 0.5, ease: 'back.out(2.2)', clearProps: '--fill', stagger: { grid: [squares.length / 7, 7], axis: 'y', amount: 1.1 }, scrollTrigger: { trigger: '.graph', start: 'top 78%' } });
  },
  /** Each plane flies to its rank. */
  fly(root: HTMLElement) {
    gsap.from('.flown', { width: '0%', duration: 1.3, ease: 'power3.out', stagger: 0.09, scrollTrigger: { trigger: root, start: 'top 72%' } });
  },
};
export type Play = keyof typeof plays;

/** Starts a scene and hands back the way to undo it. */
export function play(name: Play, root: HTMLElement) {
  const context = gsap.context(() => plays[name](root), root);
  return () => context.revert();
}
