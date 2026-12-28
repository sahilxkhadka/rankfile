'use client';
import { Picker } from '@/components/Picker';
import { useGo } from '@/lib/leaving';
import type { Place } from '@/lib/types';

/** Moves between rankings, keeping the way of ranking that was picked. */
export function CountryPicker({ places, here = '' }: { places: Place[]; here?: string }) {
  const go = useGo();
  const pick = (slug: string) => {
    const by = new URLSearchParams(location.search).get('by');
    go((slug ? `/country/${slug}` : '/rankings') + (by ? `?by=${by}` : ''));
  };
  return <Picker label="Country" text={here ? <>Change<span className="wide-only"> country</span></> : 'Pick a country'} value={here} onChange={pick} options={[{ value: '', label: 'The world' }, ...places.map(({ slug, name, iso }) => ({ value: slug, label: name, iso }))]} />;
}
