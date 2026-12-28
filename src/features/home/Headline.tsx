'use client';
import type { CSSProperties } from 'react';
import { Scene } from '@/components/Scene';
import { useHomeCountry } from '@/lib/home-country';
import type { Place } from '@/lib/types';

/** Short names, because a country has to fit where "on GitHub?" stands. */
const STOPS = ['Japan', 'Brazil', 'India', 'Kenya'];

/** Two lines at every width. The letters come in one by one, then the end turns through a few countries, the visitor's own first (see `turn` in scenes.ts). */
export function Headline({ places }: { places: Place[] }) {
  const home = useHomeCountry(places)?.name;
  const stops = home ? [home, ...STOPS.filter((name) => name !== home)] : STOPS;
  return (
    <Scene as="h1" play="turn">
      <span className="sr">Where do you rank on GitHub?</span>
      <em aria-hidden="true"><Letters>Where do you</Letters></em>
      <em aria-hidden="true">
        <Letters from={4}>{'rank '}</Letters>
        <span className="turn">
          <span><Letters from={9}>on GitHub?</Letters></span>
          {stops.map((name) => <span key={name}><Letters>{`in ${name}?`}</Letters></span>)}
        </span>
      </em>
    </Scene>
  );
}

function Letters({ children, from = 0 }: { children: string; from?: number }) {
  return [...children].map((letter, i) => <i key={i} style={{ '--i': from + i } as CSSProperties}>{letter}</i>);
}
