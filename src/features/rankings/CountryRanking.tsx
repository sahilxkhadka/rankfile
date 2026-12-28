'use client';
import { claudeCommits, livesIn, rankBy, type Row } from '@pipeline/metrics.mjs';
import { useMemo } from 'react';
import { Picker } from '@/components/Picker';
import { OVERALL } from '@/lib/lenses';
import { loadCountry } from '@/lib/load';
import type { City, Place } from '@/lib/types';
import { Ranking } from './Ranking';
import { every, useFilters } from './filters';
import { useList } from './useList';

type Props = {
  country: Place & { ranked: number }; cities: City[];
  /** The first few of the overall ranking, which come with the page. Everyone else downloads behind it. */
  rows: Row[];
};

export function CountryRanking({ country, cities, rows }: Props) {
  const filters = useFilters();
  const { get, set } = filters;
  const list = useList(country.slug, loadCountry, { key: '', rows });
  const whole = list.key === country.slug;
  const lens = whole ? filters.lens : OVERALL;
  const city = cities.find((c) => c.name === get('city'))?.name ?? '';
  const people = useMemo(() => list.rows.filter((u) => !whole || !city || livesIn(u.location, city)), [list, whole, city]);
  const ranked = useMemo(() => rankBy(people, lens), [people, lens]);
  return (
    <Ranking
      filters={filters} lens={lens} ranked={ranked} home={country} moves={!city}
      coming={whole ? undefined : country.ranked} busy={!whole && (filters.lens !== OVERALL || !!city || !!get('language'))}
      note={whole && lens.key === 'claude' ? withClaude(people) : undefined}
    >
      {cities.length > 0 && <Picker label="City" text={city ? undefined : 'City'} value={city} onChange={(value) => set({ city: value })} options={every('Every city', cities)} />}
    </Ranking>
  );
}

function withClaude(people: Row[]) {
  const checked = people.filter((u) => u.claude);
  return checked.length ? `${checked.filter(claudeCommits).length} of the ${checked.length} checked so far code with Claude.` : undefined;
}
