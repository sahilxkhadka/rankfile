/** What the lists need to know about a project. */
export type Listed = { hands: number; starter: number; help: number; stars: number; pushedAt: string; lead?: number };
export type ProjectList = { key: 'people' | 'help' | 'one'; title: string; column: string; says: string; keep: (project: Listed, now: string) => boolean; of: (project: Listed) => number };
export const PROJECT_LISTS: ProjectList[];
export function inList<T extends Listed>(projects: T[], list: ProjectList, now: string): T[];
export function leadOf(project: { commits: number | null; people: [login: string, commits: number][] }): number | undefined;
