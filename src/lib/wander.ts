import { load, type SearchRow } from './data';

/** Picks a random ranked developer. */
export async function wander() {
  const rows = await load<SearchRow[]>('search');
  const [login, , country] = rows[Math.floor(Math.random() * rows.length)];
  return `/dev/${country}/${login}`;
}
