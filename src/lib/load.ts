import type { Row, SearchIndex } from './types';

const cache = new Map<string, Promise<unknown>>();

/** Fetches one of the data files built beside the pages, once. A failed try is forgotten, so the next one starts afresh. */
function load<T>(path: string): Promise<T> {
  let hit = cache.get(path);
  if (!hit) {
    hit = fetch(`${process.env.BASE_PATH}/data/${path}.json`).then((response) => {
      if (!response.ok) throw new Error(`Couldn't load ${path} (${response.status})`);
      return response.json();
    });
    hit.catch(() => cache.delete(path));
    cache.set(path, hit);
  }
  return hit as Promise<T>;
}

export const loadCountry = (slug: string) => load<Row[]>(`countries/${slug}`);
export const loadWorld = (lens: string) => load<Row[]>(`world/${lens}`);
export const loadSearch = () => load<SearchIndex>('search');

const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
/** Someone ranked in one of these countries, as "country/login". */
export async function pickOne(slugs: string[]) {
  const slug = any(slugs);
  return `${slug}/${any(await loadCountry(slug)).login}`;
}
