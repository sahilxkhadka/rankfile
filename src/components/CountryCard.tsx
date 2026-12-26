import { Link } from 'react-router';
import { compact, flag, type Country } from '../lib/data';
import { Face } from './Face';

export const CountryCard = ({ country: c, note = `${compact(c.developers)} developers` }: { country: Country; note?: string }) => (
  <Link to={`/country/${c.slug}`}>
    <span className="flag">{flag(c.iso)}</span>
    <span className="what"><b>{c.name}</b><span>{note}</span></span>
    <small title={`Number one: ${c.top[0].login}`}><Face id={c.top[0].id} login={c.top[0].login} size={26} /><span>{c.top[0].login}</span></small>
  </Link>
);
