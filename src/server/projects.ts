import 'server-only';
import { leadOf } from '@pipeline/projects.mjs';
import type { StoredProject } from '@pipeline/store.mjs';
import type { ProjectRow, Work } from '@/lib/types';
import { colorOf, countries, everyone, everybody } from './atlas';
import { storedProjects, workOf } from './work';

const once = <T,>(make: () => T) => { let made: { value: T } | undefined; return () => (made ??= { value: make() }).value; };

const known = once(() => new Map(everybody().map((u) => [u.login, u])));

/** Every project with a page, with only the people who are ranked now. */
export const projects = once((): StoredProject[] => storedProjects().projects
  .map((p) => ({ ...p, people: p.people.filter(([login]) => known().has(login)) }))
  .filter((p) => p.people.length > 0));
const byName = once(() => new Map(projects().map((p) => [p.name.toLowerCase(), p])));
export const projectsUpdatedAt = () => storedProjects().updatedAt;

const FACES = 5;
const shorten = (text: string) => (text.length > 150 ? `${text.slice(0, 149).trimEnd()}…` : text);
export const projectRows = once((): ProjectRow[] => projects().map((p) => ({
  name: p.name, owner: p.owner, description: shorten(p.description), language: p.language, stars: p.stars, starter: p.starter, help: p.help, hands: p.hands,
  faces: p.people.slice(0, FACES).map(([login]) => [login, known().get(login)!.id]), lead: leadOf(p), pushedAt: p.pushedAt,
})));

/** A project with everyone on it, in the order of their commits. */
export type Project = NonNullable<ReturnType<typeof project>>;
export function project(name: string) {
  const p = byName().get(name.toLowerCase());
  if (!p) return undefined;
  const places = new Map(countries().map(({ slug, name, iso }) => [slug, { slug, name, iso }]));
  return { ...p, color: colorOf(p.language), people: p.people.map(([login, commits]) => { const { id, country, late } = known().get(login)!; return { login, commits, id, late, place: places.get(country)! }; }), updatedAt: storedProjects().updatedAt };
}

/** What everyone in each country works on. */
export const workIn = once(() => {
  const found = new Map<string, Record<string, Work[]>>(countries().map(({ slug }) => [slug, {}]));
  for (const { country, user } of everyone()) { const work = workOf(user.login); if (work.length) found.get(country)![user.login] = work; }
  return found;
});
