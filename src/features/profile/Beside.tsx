import { Face } from '@/components/Face';
import { Link } from '@/components/Link';
import { inside, plural } from '@/lib/format';
import { devPath } from '@/lib/site';
import type { Profile } from '@/server/atlas';

/** Their own few lines of the country's ranking: who is closest, and by how much. */
export function Beside({ user, rank, country, near }: Profile) {
  if (!near.length) return null;
  const rows = [...near, { login: user.login, id: user.id, score: user.score, late: user.late, place: rank }].sort((a, b) => a.place - b.place);
  // Where there is only room for three lines, these are the three.
  const first = Math.max(0, Math.min(rows.findIndex((row) => row.place === rank) - 1, rows.length - 3));
  return (
    <section className="beside">
      <div>
        <header><h2>Closest {inside(country.name)}</h2><Link href={`/country/${country.slug}`}>See all</Link></header>
        <ol>
          {rows.map(({ login, id, score, place, late }, i) => {
            const gap = Math.abs(score - user.score);
            const row = <><span>#{place}</span><Face id={id} login={login} size={40} /><b>{login}{place !== rank && <small>{gap ? `${plural(gap, 'point')} ${place < rank ? 'ahead' : 'behind'}` : 'Level on points'}</small>}</b><strong>{score}</strong></>;
            return <li key={login} className={i < first || i > first + 2 ? 'far' : undefined}>{place === rank ? <div aria-current="true">{row}</div> : <Link href={devPath(country.slug, { login, late })}>{row}</Link>}</li>;
          })}
        </ol>
      </div>
    </section>
  );
}
