import type { Lens, Row } from '@pipeline/metrics.mjs';
import { show } from '@/lib/format';

const PLACES = [10, 50, 100];

/** What it takes to be near the top: the number of whoever is 10th, 50th and 100th. It keeps its room until the ranking is here. */
export function Cuts({ lens, ranked }: { lens: Lens; ranked?: Row[] }) {
  if (ranked && ranked.length <= PLACES[0]) return null;
  const cuts = PLACES.flatMap((place) => { const last = ranked?.[place - 1]; return last ? [{ place, takes: show(lens, last) }] : []; });
  return (
    <dl className="cuts">
      {/* Streaks stop at a year, so the 10th and the 100th can need the same. Once is enough. */}
      {cuts.filter(({ takes }, i) => takes !== cuts[i + 1]?.takes).map(({ place, takes }) => (
        <div key={place}><dt>Top {place}<span className="max-[860px]:hidden"> from</span></dt><dd>{takes}</dd></div>
      ))}
    </dl>
  );
}
