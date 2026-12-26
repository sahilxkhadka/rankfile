import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Scroll-driven motion, by name. A `Scene` picks one and downloads this file once its page is on screen. */
const plays = {
  /** The yellow first screen lifts away like a page. */
  lift(root: HTMLElement) {
    if (matchMedia('(min-width: 1181px)').matches) gsap.to(root, { borderBottomLeftRadius: 90, borderBottomRightRadius: 90, scaleX: 0.95, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.4 } });
  },
  /** The plane slides in, its seats pop up row by row and then fill. */
  board(root: HTMLElement) {
    const seats = gsap.utils.toArray<HTMLElement>('.seat', root).filter((seat) => seat.offsetWidth);
    if (matchMedia('(min-width: 761px)').matches) gsap.from('.fuselage', { xPercent: -14, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'center center', scrub: 0.8 } });
    gsap.from(seats, { scale: 0, duration: 0.5, ease: 'back.out(2)', stagger: { grid: [6, seats.length / 6], from: 'start', axis: 'x', amount: 0.7 }, scrollTrigger: { trigger: '.fuselage', start: 'top 85%' } });
    gsap.from('.seat.lit i', { scaleY: 0, duration: 0.6, ease: 'power3.out', stagger: { amount: 0.8, from: 'random' }, scrollTrigger: { trigger: '.fuselage', start: 'top 65%' } });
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
