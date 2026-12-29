import { FlaggedFace } from '@/components/Face';
import type { Place } from '@/lib/types';
import type { Pairing } from '@/server/pairings';

/** Match-ups to start from, for someone who has nobody in mind. */
export const Pairings = ({ list, places, pick }: { list: Pairing[]; places: Map<string, Place>; pick: (a: string, b: string) => void }) => (
  <section className="pairings">
    <h2>Good match-ups</h2>
    <ul>
      {list.map(({ title, people: [a, b] }) => (
        <li key={title}>
          <button onClick={() => pick(`${a.country}/${a.login}`, `${b.country}/${b.login}`)}>
            <span className="pair"><FlaggedFace id={a.id} login={a.login} size={64} from={places.get(a.country)} /><FlaggedFace id={b.id} login={b.login} size={64} from={places.get(b.country)} /></span>
            <span><small>{title}</small>{' '}<b>{a.login}</b>{' '}<b>{b.login}</b></span>
          </button>
        </li>
      ))}
    </ul>
  </section>
);
