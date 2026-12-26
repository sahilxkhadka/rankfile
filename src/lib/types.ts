export type { Lens, Row, User } from '@pipeline/metrics.mjs';

export type Place = { slug: string; name: string; iso: string };
export type Country = Place & { region: string; developers: number; ranked: number; checked: number; withClaude: number };
export type City = { name: string; count: number };
export type SearchIndex = {
  countries: [slug: string, name: string, iso: string, ranked: number, developers: number][];
  people: [login: string, name: string, country: number, id: number][];
};
