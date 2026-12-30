import 'server-only';
import { PROJECT_LISTS, SORTS, inList, leadOf } from '@pipeline/projects.mjs';
import type { StoredProject } from '@pipeline/store.mjs';
import type { ProjectRow, Work } from '@/lib/types';
import { colorOf, countries, everyone, everybody } from './atlas';
import { shelfOf } from '@/lib/site';
import { storedProjects, workOf } from './work';

const once = <T,>(make: () => T) => { let made: { value: T } | undefined; return () => (made ??= { value: make() }).value; };

const known = once(() => new Map(everybody().map((u) => [u.login, u])));

/** Every project, with only the people who are ranked now. */
export const projects = once((): StoredProject[] => storedProjects().projects
  .map((p) => ({ ...p, people: p.people.filter(([login]) => known().has(login)) }))
  .map((p) => ({ ...p, late: p.late || !p.people.length })));
/** Those with a page of their own. */
export const projectPages = () => projects().filter((p) => !p.late);
const byName = once(() => new Map(projects().map((p) => [p.name.toLowerCase(), p])));
export const projectsUpdatedAt = () => storedProjects().updatedAt;

const FACES = 5;
export const projectRows = once((): ProjectRow[] => projects().map((p) => ({
  name: p.name, owner: p.owner, language: p.language, stars: p.stars, forks: p.forks, lately: p.lately ?? 0, late: p.late ? 1 : undefined, starter: p.starter, help: p.help, hands: p.hands,
  faces: p.people.slice(0, FACES).map(([login]) => [login, known().get(login)!.id]), lead: leadOf(p), pushedAt: p.pushedAt,
})));

/** The place of each project in the rankings by stars, forks and activity. */
const placesBy = once(() => Object.fromEntries((['stars', 'forks', 'activity'] as const).map((key) => [key, new Map(inList(projectRows(), PROJECT_LISTS[0], projectsUpdatedAt(), SORTS.find((sort) => sort.key === key)).map((p, i) => [p.name, i + 1]))])));

/** A project with everyone on it, in the order of their commits. */
export type Project = NonNullable<ReturnType<typeof project>>;
export function project(name: string) {
  const p = byName().get(name.toLowerCase());
  if (!p) return undefined;
  const places = new Map(countries().map(({ slug, name, iso }) => [slug, { slug, name, iso }]));
  const ranks = { stars: placesBy().stars.get(p.name), forks: placesBy().forks.get(p.name), activity: placesBy().activity.get(p.name) };
  return { ...p, ranks, color: colorOf(p.language), people: p.people.map(([login, commits]) => { const { id, country, late } = known().get(login)!; return { login, commits, id, late, place: places.get(country)! }; }), updatedAt: storedProjects().updatedAt };
}

/** The projects without a page of their own, in files by the first letter of the owner. */
export const shelves = once(() => Map.groupBy(projects().filter((p) => p.late), (p) => shelfOf(p.name)));

/** What everyone in each country works on. */
export const workIn = once(() => {
  const found = new Map<string, Record<string, Work[]>>(countries().map(({ slug }) => [slug, {}]));
  for (const { country, user } of everyone()) { const work = workOf(user.login); if (work.length) found.get(country)![user.login] = work; }
  return found;
});
