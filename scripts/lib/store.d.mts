import type { User } from './metrics.mjs';

export type StoredCountry = {
  slug: string; name: string; iso: string; region: string; cities: string[];
  updatedAt: string; developers: number; entryFollowers: number; users: User[];
};
export function loadAll(): StoredCountry[];
export function uniqueUsers(all: StoredCountry[]): (User & { country: string })[];
export type StoredProject = {
  name: string; owner: number; by: 'team' | 'person'; description: string; homepage?: string;
  stars: number; forks: number; language: string | null; license: string; topics: string[]; since: number; pushedAt: string;
  /** Open issues marked for newcomers, and ones that ask for help. */
  starter: number; help: number;
  /** Everyone's commits in the past year. Null where GitHub couldn't count them. */
  commits: number | null;
  /** The same for the past 30 days. */
  lately?: number | null;
  funding: [platform: string, url: string][];
  /** How many ranked developers made commits, and the first of them with their number. */
  hands: number; people: [login: string, commits: number][];
  /** Here for its place in the rankings by stars, forks or activity. It has no page built ahead. */
  late?: boolean;
};
export function loadProjects(): { updatedAt: string; asked: number; projects: StoredProject[] } | null;
