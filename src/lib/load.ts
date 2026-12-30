import type { Profile } from '@/server/atlas';
import type { Project } from '@/server/projects';
import type { ProjectRow, Row, SearchIndex, Work } from './types';

const cache = new Map<string, Promise<unknown>>();

/** Fetches one of the data files built beside the pages, once. A failed try is forgotten, so the next one starts afresh. `none` stands in for a file that doesn't exist. */
function load<T>(path: string, none?: T): Promise<T> {
  let hit = cache.get(path);
  if (!hit) {
    hit = fetch(`${process.env.BASE_PATH}/data/${path}.json`).then((response) => {
      if (response.status === 404 && none) return none;
      if (!response.ok) throw new Error(`Couldn't load ${path} (${response.status})`);
      return response.json();
    });
    hit.catch(() => cache.delete(path));
    cache.set(path, hit);
  }
  return hit as Promise<T>;
}

export const loadCountry = (slug: string) => load<Row[]>(`countries/${slug}`, []);
/** Whoever in a country has no page built ahead, by username. */
export const loadLatecomers = (slug: string) => load<Record<string, Profile>>(`latecomers/${slug}`, {});
export const loadWorld = (lens: string) => load<Row[]>(`world/${lens}`);
/** The projects that people of a country work on, by username. */
export const loadWork = (slug: string) => load<Record<string, Work[]>>(`work/${slug}`, {});
/** The projects without a page built ahead, by name in small letters. */
export const loadShelf = (letter: string) => load<Record<string, Project>>(`shelves/${letter}`, {});
export const loadProjects = () => load<ProjectRow[]>('projects');
export const loadSearch = () => load<SearchIndex>('search');

const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
/** Someone ranked in one of these countries, as "country/login". */
export async function pickOne(slugs: string[]) {
  const slug = any(slugs);
  return `${slug}/${any(await loadCountry(slug)).login}`;
}
