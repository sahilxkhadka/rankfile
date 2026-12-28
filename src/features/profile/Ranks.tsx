import { PlaneIcon } from 'lucide-react';
import { Link } from '@/components/Link';
import { Scene } from '@/components/Scene';
import { inside, show } from '@/lib/format';
import { lensOf } from '@/lib/lenses';
import type { Profile } from '@/server/atlas';

const NOTES: Record<string, string> = { contributions: ' public', total: ' with private' };

/** Each other ranking they are in, as a flight towards number one. */
export const Ranks = ({ user, country, ranks }: Profile) => (
  <Scene play="fly" className="band routes">
    <h2>Other ranks {inside(country.name)}</h2>
    <ul>
      {ranks.map(({ key, place, of }) => {
        const lens = lensOf(key);
        const way = of > 1 ? 1 - (place - 1) / (of - 1) : 1;
        return (
          <li key={key} className={key === 'claude' ? 'clay' : undefined}>
            <Link href={`/country/${country.slug}?by=${key}`}>
              <span className="what">{lens.title}<small>{show(lens, user)}{NOTES[key]}</small></span>
              <span className={way > 0.93 ? 'track landed' : 'track'} aria-hidden="true"><span className="flown" style={{ width: `${Math.round(way * 100)}%` }}><PlaneIcon /></span></span>
              <b>#{place}<small> of {of}</small></b>
            </Link>
          </li>
        );
      })}
    </ul>
  </Scene>
);
