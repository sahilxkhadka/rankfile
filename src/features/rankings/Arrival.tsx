import { UserPlusIcon } from 'lucide-react';
import { Crumbs } from '@/components/Crumbs';
import { Facts, type Fact } from '@/components/Facts';
import { Flag } from '@/components/Flag';
import { Link } from '@/components/Link';
import { buttonVariants } from '@/components/ui/button';
import type { Language, Place } from '@/lib/types';
import { CountryPicker } from './CountryPicker';
import { Languages } from './Languages';
import { ShareButton } from './ShareButton';

type Props = { title: string; country?: Place; places: Place[]; facts: Fact[]; languages: Language[] };

/** The top of a ranking: where it is, what stands out about it, and the way to anywhere else. */
export const Arrival = ({ title, country, places, facts, languages }: Props) => (
  <section className="arrival">
    {country && <Crumbs trail={[['/rankings', 'World']]} here={country.name} />}
    <div className="where">
      <h1>{country && <Flag iso={country.iso} />} {title}</h1>
      <div className="doors">
        <CountryPicker places={places} here={country?.slug} />
        <Link className={buttonVariants({ variant: 'secondary' })} href="/how#join"><UserPlusIcon />Add yourself</Link>
        <ShareButton />
      </div>
    </div>
    <div className="brief">
      <Facts facts={facts} />
      {languages.length > 0 && <Languages languages={languages} />}
    </div>
  </section>
);
