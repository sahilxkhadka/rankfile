import { Link } from 'react-router';
import { num, type User } from '../lib/data';
import { Face } from './Face';

export const Podium = ({ three, label }: { three: Pick<User, 'login' | 'id' | 'score' | 'country'>[]; label: string }) => (
  <ol className="podium" aria-label={label}>
    {three.map((u, i) => <li key={u.login}><Link to={`/dev/${u.country}/${u.login}`}><Face id={u.id} login={u.login} size={i ? 64 : 88} /><b>{u.login}</b><span>{num(u.score)}</span><i>{i + 1}</i></Link></li>)}
  </ol>
);
