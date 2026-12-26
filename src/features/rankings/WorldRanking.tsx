'use client';
import type { Lens, Row } from '@pipeline/metrics.mjs';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Picker } from '@/components/Picker';
import { OVERALL } from '@/lib/lenses';
import { loadWorld } from '@/lib/load';
import { languagesOf } from '@/lib/tally';
import type { Place } from '@/lib/types';
import { Ranking } from './Ranking';
import { every, useFilters } from './filters';

/** The page comes with the overall ranking. The others download when they are picked, and the old one stays until then. */
function useBoard(lens: Lens, overall: Row[]) {
  const [board, setBoard] = useState({ lens: OVERALL, rows: overall });
  useEffect(() => {
    let current = true;
    const rows = lens === OVERALL ? Promise.resolve(overall) : loadWorld(lens.key);
    rows.then((next) => { if (current) setBoard({ lens, rows: next }); }, () => toast("That ranking didn't load. Try again."));
    return () => { current = false; };
  }, [lens, overall]);
  return board;
}

export function WorldRanking({ rows, places }: { rows: Row[]; places: (Place & { region: string })[] }) {
  const filters = useFilters();
  const { get, set } = filters;
  const board = useBoard(filters.lens, rows);
  const [region, language] = [get('region'), get('language')];
  const home = useMemo(() => new Map(places.map((place) => [place.slug, place])), [places]);
  const regionOf = (u: Row) => home.get(u.country!)!.region;
  // Only offer regions that lead somewhere.
  const regions = [...new Set([...board.rows.map(regionOf), ...(region ? [region] : [])])].sort();
  const shown = board.rows.filter((u) => (!region || regionOf(u) === region) && (!language || u.language === language));
  return (
    <Ranking filters={filters} lens={board.lens} ranked={board.rows} shown={shown} find="Find someone" home={home} busy={board.lens !== filters.lens}>
      <Picker label="Region" value={region} onChange={(value) => set({ region: value })} options={every('Every region', regions)} />
      <Picker label="Language" value={language} onChange={(value) => set({ language: value })} options={every('Every language', languagesOf(board.rows).map(([name]) => name))} />
    </Ranking>
  );
}
