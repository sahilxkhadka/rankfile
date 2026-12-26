import type { User } from './metrics.mjs';

export type StoredCountry = {
  slug: string; name: string; iso: string; region: string; cities: string[];
  updatedAt: string; developers: number; entryFollowers: number; users: User[];
};
export function loadAll(): StoredCountry[];
export function uniqueUsers(all: StoredCountry[]): (User & { country: string })[];
