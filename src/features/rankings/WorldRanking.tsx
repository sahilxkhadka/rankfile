'use client';
import type { Row } from '@pipeline/metrics.mjs';
import { useMemo } from 'react';
import { OVERALL, lensOf } from '@/lib/lenses';
import { loadWorld } from '@/lib/load';
import type { Place } from '@/lib/types';
import { Ranking } from './Ranking';
import { useFilters } from './filters';
import { useList } from './useList';

export function WorldRanking({ rows, places }: { rows: Row[]; places: Place[] }) {
  const filters = useFilters();
  const board = useList(filters.lens.key, loadWorld, { key: OVERALL.key, rows });
  const home = useMemo(() => new Map(places.map((place) => [place.slug, place])), [places]);
  return <Ranking filters={filters} lens={lensOf(board.key)} ranked={board.rows} home={home} busy={board.key !== filters.lens.key} />;
}
