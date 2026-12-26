import type { Country } from './data';

// Browsers disagree on these names, so both spellings have to match.
const OLD: Record<string, string> = { Katmandu: 'Kathmandu', Calcutta: 'Kolkata', Saigon: 'Ho_Chi_Minh', Rangoon: 'Yangon', Kiev: 'Kyiv' };
const cityOf = (zone: string) => { const city = zone.split('/').at(-1)!; return OLD[city] ?? city; };

/** The visitor's country, guessed from the device's time zone. Nothing leaves the browser. */
export function homeCountry(countries: Country[]): Country | undefined {
  try {
    const here = cityOf(Intl.DateTimeFormat().resolvedOptions().timeZone);
    return countries.find((c) => {
      const locale = new Intl.Locale('und', { region: c.iso }) as Intl.Locale & { getTimeZones?: () => string[]; timeZones?: string[] };
      return (locale.getTimeZones?.() ?? locale.timeZones ?? []).some((zone) => cityOf(zone) === here);
    });
  } catch {
    return undefined;
  }
}
