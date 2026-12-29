'use client';
import type { Row } from '@pipeline/metrics.mjs';
import { useMemo, useState } from 'react';
import { OVERALL } from '@/lib/lenses';
import type { Place } from '@/lib/types';
import { RankTable } from './RankTable';

const FIRST = 25;

/** The overall ranking of a few people, with nothing to choose. */
export function ShortRanking({ people, home }: { people: Row[]; /** The country they are in, or every country they come from. */ home: Place | Place[] }) {
  const [all, setAll] = useState(people.length <= FIRST);
  const places = useMemo(() => new Map(people.map((u, i) => [u.login, i + 1])), [people]);
  const from = useMemo(() => (Array.isArray(home) ? new Map(home.map((place) => [place.slug, place])) : home), [home]);
  return (
    <div className="page flush">
      <div className="board alone">
        <RankTable users={all ? people : people.slice(0, FIRST)} lens={OVERALL} places={places} home={from} />
        {!all && <button type="button" className="more" onClick={() => setAll(true)}>Show all {people.length}</button>}
      </div>
    </div>
  );
}
