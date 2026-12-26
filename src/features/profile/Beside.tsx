import { ArrowDownIcon, ArrowUpIcon } from 'lucide-react';
import { Face } from '@/components/Face';
import { Link } from '@/components/Link';
import { inside, plural } from '@/lib/format';
import type { Profile } from '@/server/atlas';

/** Who is just ahead and just behind, and by how much. */
export function Beside({ user, rank, country, above, below }: Profile) {
  const sides = [
    { Icon: ArrowUpIcon, other: above, place: rank - 1, word: 'ahead', end: ['Nobody is ahead', `Number one ${inside(country.name)}`] },
    { Icon: ArrowDownIcon, other: below, place: rank + 1, word: 'behind', end: ['End of the list', `Everyone ${inside(country.name)}`] },
  ];
  return (
    <nav className="beside" aria-label={`Next to ${user.login} in the ranking`}>
      {sides.map(({ Icon, other, place, word, end: [note, title] }) => {
        const gap = other ? Math.abs(other.score - user.score) : 0;
        return (
          <Link key={word} href={other ? `/dev/${country.slug}/${other.login}` : `/country/${country.slug}`}>
            <Icon />
            {other && <Face id={other.id} login={other.login} size={64} />}
            <span><small>{other ? `#${place}, ${gap ? `${plural(gap, 'point')} ${word}` : 'level on points'}` : note}</small><b>{other?.login ?? title}</b></span>
          </Link>
        );
      })}
    </nav>
  );
}
