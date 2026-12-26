import { useSyncExternalStore } from 'react';
import type { Place } from './types';

// Browsers disagree on these names, so both spellings have to match.
const OLD: Record<string, string> = { Katmandu: 'Kathmandu', Calcutta: 'Kolkata', Saigon: 'Ho_Chi_Minh', Rangoon: 'Yangon', Kiev: 'Kyiv' };
const cityOf = (zone: string) => { const city = zone.split('/').at(-1)!; return OLD[city] ?? city; };
const zones = (iso: string) => {
  const locale = new Intl.Locale('und', { region: iso }) as Intl.Locale & { getTimeZones?: () => string[]; timeZones?: string[] };
  return locale.getTimeZones?.() ?? locale.timeZones ?? [];
};

let found: { slug?: string } | undefined;
function guess(places: Place[]) {
  try {
    const here = cityOf(Intl.DateTimeFormat().resolvedOptions().timeZone);
    return places.find((place) => zones(place.iso).some((zone) => cityOf(zone) === here))?.slug;
  } catch {
    return undefined;
  }
}

const never = () => () => {};
/** The visitor's country, guessed from the device's time zone. Nothing leaves the browser. */
export function useHomeCountry<T extends Place>(places: T[]): T | undefined {
  const slug = useSyncExternalStore(never, () => (found ??= { slug: guess(places) }).slug, () => undefined);
  return places.find((place) => place.slug === slug);
}
