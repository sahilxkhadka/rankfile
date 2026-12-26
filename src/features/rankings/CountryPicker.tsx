'use client';
import { useRouter } from 'next/navigation';
import { Picker } from '@/components/Picker';
import type { Place } from '@/lib/types';

/** Moves between rankings, keeping the way of ranking that was picked. */
export function CountryPicker({ places, here = '' }: { places: Place[]; here?: string }) {
  const router = useRouter();
  const go = (slug: string) => {
    const by = new URLSearchParams(location.search).get('by');
    router.push((slug ? `/country/${slug}` : '/rankings') + (by ? `?by=${by}` : ''));
  };
  return <Picker label="Country" text={here ? 'Change country' : 'Pick a country'} variant="outline" value={here} onChange={go} options={[{ value: '', label: 'The world' }, ...places.map(({ slug, name, iso }) => ({ value: slug, label: name, iso }))]} />;
}
