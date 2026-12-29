import type { ReactNode } from 'react';
import { Flag } from '@/components/Flag';
import { Info } from '@/components/Info';
import type { Language, Place } from '@/lib/types';
import { CountryPicker } from './CountryPicker';
import { Languages } from './Languages';

type Props = { title: string; country?: Place; places: Place[]; languages: Language[]; /** Who is on the list, in a sentence. */ children: ReactNode };

/** The top of a ranking: where it is, who is on it, what they write, and the way to anywhere else. */
export const Arrival = ({ title, country, places, languages, children }: Props) => (
  <section className="arrival">
    <div className="where">
      <h1>{country && <><Flag iso={country.iso} />{'\u00a0'}</>}{title}{'\u00a0'}<Info label="Who is on this list">{children}</Info></h1>
      <CountryPicker places={places} here={country?.slug} />
    </div>
    {languages.length > 0 && <Languages languages={languages} />}
  </section>
);
