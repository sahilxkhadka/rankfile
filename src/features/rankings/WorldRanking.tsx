'use client';
import type { Row } from '@pipeline/metrics.mjs';
import { useMemo } from 'react';
import { Picker } from '@/components/Picker';
import { SearchButton } from '@/features/search/SearchButton';
import { buttonVariants } from '@/components/ui/button';
import { OVERALL, lensOf } from '@/lib/lenses';
import { loadWorld } from '@/lib/load';
import { languagesOf } from '@/lib/tally';
import type { Place } from '@/lib/types';
import { Ranking } from './Ranking';
import { every, useFilters } from './filters';
import { useList } from './useList';

export function WorldRanking({ rows, places }: { rows: Row[]; places: (Place & { region: string })[] }) {
  const filters = useFilters();
  const { get, set } = filters;
  const board = useList(filters.lens.key, loadWorld, { key: OVERALL.key, rows });
  const [region, language] = [get('region'), get('language')];
  const home = useMemo(() => new Map(places.map((place) => [place.slug, place])), [places]);
  const regionOf = (u: Row) => home.get(u.country!)!.region;
  // Only offer regions that lead somewhere.
  const regions = [...new Set([...board.rows.map(regionOf), ...(region ? [region] : [])])].sort();
  const shown = board.rows.filter((u) => (!region || regionOf(u) === region) && (!language || u.language === language));
  return (
    <Ranking
      filters={filters} lens={lensOf(board.key)} ranked={board.rows} shown={shown} home={home} file="world" busy={board.key !== filters.lens.key}
      stranger={<><p>This page stops at the world's top {rows.length}. Search covers everyone who is ranked.</p><SearchButton className={buttonVariants({ variant: 'secondary' })}>Search everyone</SearchButton></>}
    >
      <Picker label="Region" value={region} onChange={(value) => set({ region: value })} options={every('Every region', regions.map((name) => ({ name })))} />
      <Picker label="Language" value={language} onChange={(value) => set({ language: value })} options={every('Every language', languagesOf(board.rows).map(([name, count]) => ({ name, count })))} />
    </Ranking>
  );
}
