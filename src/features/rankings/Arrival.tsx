import { Crumbs } from '@/components/Crumbs';
import { Facts, type Fact } from '@/components/Facts';
import { Flag } from '@/components/Flag';
import type { Place } from '@/lib/types';
import { CountryPicker } from './CountryPicker';

/** The top of a ranking: where it is, a few facts, and the way to anywhere else. */
export const Arrival = ({ title, country, places, facts }: { title: string; country?: Place; places: Place[]; facts: Fact[] }) => (
  <section className="arrival">
    {country && <Crumbs trail={[['/rankings', 'World']]} here={country.name} />}
    <div className="where">
      <h1>{country && <Flag iso={country.iso} />} {title}</h1>
      <CountryPicker places={places} here={country?.slug} />
    </div>
    <Facts facts={facts} />
  </section>
);
