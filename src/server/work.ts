import 'server-only';
import { loadProjects, type StoredProject } from '@pipeline/store.mjs';
import type { Work } from '@/lib/types';

// The only place that reads data/projects.json: the open source projects that ranked developers work on.
let read: ReturnType<typeof load> | undefined;
const load = () => loadProjects() ?? { updatedAt: new Date(0).toISOString(), asked: 0, projects: [] as StoredProject[] };
export const storedProjects = () => (read ??= load());

let made: Map<string, Work[]> | undefined;
/** What everyone works on, most commits first. */
export function works() {
  if (made) return made;
  made = new Map<string, Work[]>();
  for (const { name, owner, people, late } of storedProjects().projects) for (const [login, commits] of people) made.set(login, [...(made.get(login) ?? []), late ? [name, commits, owner, 1] : [name, commits, owner]]);
  for (const work of made.values()) work.sort((a, b) => b[1] - a[1]);
  return made;
}
export const workOf = (login: string) => works().get(login) ?? [];
