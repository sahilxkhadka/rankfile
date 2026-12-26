'use client';
import { useRouter } from 'next/navigation';
import { Flag } from '@/components/Flag';
import { Link } from '@/components/Link';
import { Picker } from '@/components/Picker';
import { useHomeCountry } from '@/lib/home-country';
import { pickOne } from '@/lib/load';
import type { Place } from '@/lib/types';

/** Ways into a country: the visitor's own, all of them, the four biggest, or luck. */
export function Quick({ places, biggest }: { places: Place[]; biggest: string[] }) {
  const router = useRouter();
  const home = useHomeCountry(places);
  const shown = biggest.filter((slug) => slug !== home?.slug).slice(0, 4).map((slug) => places.find((place) => place.slug === slug)!);
  const entry = (place: Place, className?: string) => <Link key={place.slug} href={`/country/${place.slug}`} className={className}><Flag iso={place.iso} /> {place.name}</Link>;
  return (
    <div className="quick rail">
      {home && entry(home, 'mine')}
      <Picker label="Country" text={`All ${places.length} countries`} variant="outline" className="rounded-full" value="" onChange={(slug) => router.push(`/country/${slug}`)} options={places.map((place) => ({ value: place.slug, label: place.name, iso: place.iso }))} />
      {shown.map((place) => entry(place))}
      <button onClick={async () => router.push(`/dev/${await pickOne(places.map((place) => place.slug))}`)}>Surprise me</button>
    </div>
  );
}
