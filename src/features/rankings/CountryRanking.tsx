'use client';
import { livesIn, rankBy, type Row } from '@pipeline/metrics.mjs';
import { useMemo } from 'react';
import { Link } from '@/components/Link';
import { Picker } from '@/components/Picker';
import { inside, num, plural } from '@/lib/format';
import { OVERALL } from '@/lib/lenses';
import { loadCountry } from '@/lib/load';
import type { City, Language, Place } from '@/lib/types';
import { Ranking } from './Ranking';
import { every, useFilters } from './filters';
import { useList } from './useList';

type Props = {
  country: Place & { ranked: number }; entryFollowers: number; cities: City[]; languages: Language[];
  /** The first few of the overall ranking, which come with the page. Everyone else downloads behind it. */
  rows: Row[];
};

export function CountryRanking({ country, entryFollowers, cities, languages, rows }: Props) {
  const filters = useFilters();
  const { get, set } = filters;
  const list = useList(country.slug, loadCountry, { key: '', rows });
  const whole = list.key === country.slug;
  const lens = whole ? filters.lens : OVERALL;
  const city = cities.find((c) => c.name === get('city'))?.name ?? '';
  const language = get('language');
  const ranked = useMemo(() => rankBy(list.rows.filter((u) => !whole || !city || livesIn(u.location, city)), lens), [list, whole, lens, city]);
  const shown = whole && language ? ranked.filter((u) => u.language === language) : ranked;
  return (
    <Ranking
      filters={filters} lens={lens} ranked={ranked} shown={shown} home={country} moves={!city} file={country.slug}
      coming={whole ? undefined : country.ranked} busy={!whole && (filters.lens !== OVERALL || !!city || !!language)}
      stranger={<p>These are the {num(country.ranked)} most-followed developers {inside(country.name)}, so it takes about {plural(entryFollowers, 'follower')} to be here. <Link href="/how#join">Add yourself</Link> with any number.</p>}
    >
      {cities.length > 0 && <Picker label="City" value={city} onChange={(value) => set({ city: value })} options={every('Every city', cities)} />}
      {languages.length > 1 && <Picker label="Language" value={language} onChange={(value) => set({ language: value })} options={every('Every language', languages)} />}
    </Ranking>
  );
}
