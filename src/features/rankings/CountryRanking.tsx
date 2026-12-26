'use client';
import { livesIn, rankBy, type Row } from '@pipeline/metrics.mjs';
import { useMemo } from 'react';
import { Picker } from '@/components/Picker';
import { inside } from '@/lib/format';
import type { City, Place } from '@/lib/types';
import { Ranking } from './Ranking';
import { useFilters } from './filters';

export function CountryRanking({ country, rows, cities }: { country: Place; rows: Row[]; cities: City[] }) {
  const filters = useFilters();
  const { get, set, lens } = filters;
  const city = cities.find((c) => c.name === get('city'))?.name ?? '';
  const ranked = useMemo(() => rankBy(rows.filter((u) => !city || livesIn(u.location, city)), lens), [rows, lens, city]);
  return (
    <Ranking filters={filters} lens={lens} ranked={ranked} shown={ranked} find={`Find someone ${inside(country.name)}`} home={country} moves={!city}>
      {cities.length > 0 && <Picker label="City" value={city} onChange={(value) => set({ city: value })} options={[{ value: '', label: 'Every city' }, ...cities.map((c) => ({ value: c.name, label: c.name, note: String(c.count) }))]} />}
    </Ranking>
  );
}
