/** What the lists need to know about a project. */
export type Listed = { hands: number; starter: number; help: number; stars: number; forks: number; lately?: number | null; pushedAt: string; lead?: number };
export type ProjectSort = { key: 'stars' | 'forks' | 'activity' | 'people' | 'issues'; title: string; column: string; says: string; of: (project: Listed) => number };
export type ProjectList = { key: 'all' | 'help' | 'one'; title: string; sort: ProjectSort['key']; says?: string };
export const TOP: number;
export const SORTS: ProjectSort[];
export const PROJECT_LISTS: ProjectList[];
export function sortsOf(list: ProjectList): ProjectSort[];
export function inList<T extends Listed>(projects: T[], list: ProjectList, now: string, sort?: ProjectSort): T[];
export function leadOf(project: { commits: number | null; people: [login: string, commits: number][] }): number | undefined;
