import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Motion that needs GSAP, by name. A `Scene` picks one and downloads this file once its page is on screen. */
const plays = {
  /** The first screen lifts away like a page. */
  lift(root: HTMLElement) {
    if (matchMedia('(min-width: 1181px)').matches) gsap.to(root, { borderBottomLeftRadius: 90, borderBottomRightRadius: 90, scaleX: 0.95, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.4 } });
  },
  /** The end of the headline turns through three countries and comes back. Pointing at the headline turns it again, through others. */
  turn(root: HTMLElement) {
    const [rest, ...stops] = gsap.utils.toArray<HTMLElement>('.turn > span', root);
    const next = gsap.utils.wrap(gsap.utils.shuffle(stops));
    let turned = 0, timeline: gsap.core.Timeline | undefined;
    const go = (delay = 0) => {
      if (timeline && timeline.progress() < 1) return;
      timeline = gsap.timeline({ delay, defaults: { duration: 0.6, ease: 'power3.inOut', stagger: 0.024 } });
      [rest, next(turned++), next(turned++), next(turned++), rest].forEach((word, i, round) => {
        if (!i) return;
        const at = (i - 1) * 1.55;
        timeline!.to(round[i - 1].children, { yPercent: -125 }, at).set(word, { visibility: 'visible' }, at).set(word.children, { yPercent: 125, stagger: 0 }, at)
          .to(word.children, { yPercent: 0 }, at + 0.07);
      });
    };
    const again = () => go();
    go(1.7);
    root.addEventListener('pointerenter', again);
    return () => { root.removeEventListener('pointerenter', again); timeline?.kill(); };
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
