import type { CSSProperties } from 'react';
import { Scene } from '@/components/Scene';

/** From every part of the world, and short, because a country has to fit where "on GitHub?" stands. */
const STOPS = ['Japan', 'Brazil', 'Kenya', 'France', 'India', 'Mexico', 'Nigeria', 'Poland', 'Egypt', 'Chile'];

/** Two lines at every width. The letters come in one by one, then the end turns through a few countries (see `turn` in scenes.ts). */
export const Headline = () => (
  <Scene as="h1" play="turn">
    <span className="sr">Where do you rank on GitHub?</span>
    <em aria-hidden="true"><Letters>Where do you</Letters></em>
    <em aria-hidden="true">
      <Letters from={4}>{'rank '}</Letters>
      <span className="turn">
        <span><Letters from={9}>on GitHub?</Letters></span>
        {STOPS.map((name) => <span key={name}><Letters>{`in ${name}?`}</Letters></span>)}
      </span>
    </em>
  </Scene>
);

function Letters({ children, from = 0 }: { children: string; from?: number }) {
  return [...children].map((letter, i) => <i key={i} style={{ '--i': from + i } as CSSProperties}>{letter}</i>);
}
