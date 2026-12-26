import { load, type SearchRow } from './data';

/** A random ranked developer, as "country/login". */
export async function pickOne() {
  const rows = await load<SearchRow[]>('search');
  const [login, , country] = rows[Math.floor(Math.random() * rows.length)];
  return `${country}/${login}`;
}
export const wander = async () => `/dev/${await pickOne()}`;
