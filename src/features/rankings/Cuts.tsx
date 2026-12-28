import type { Lens, Row } from '@pipeline/metrics.mjs';
import { show } from '@/lib/format';

const PLACES = [10, 50, 100];

/** What it takes to be near the top: the number of whoever is 10th, 50th and 100th. It keeps its room until the ranking is here. */
export const Cuts = ({ lens, ranked }: { lens: Lens; ranked?: Row[] }) => (!ranked || ranked.length > PLACES[0]) && (
  <dl className="cuts">
    {ranked && PLACES.filter((place) => place < ranked.length).map((place) => <div key={place}><dt>Top {place}<span className="max-[860px]:hidden"> from</span></dt><dd>{show(lens, ranked[place - 1])}</dd></div>)}
  </dl>
);
