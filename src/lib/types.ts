export type { Lens, Row, User } from '@pipeline/metrics.mjs';

export type Place = { slug: string; name: string; iso: string };
export type Country = Place & { developers: number; ranked: number };
/** How many people mostly write a language, and its colour on GitHub. */
export type Language = { name: string; count: number; color: string };
export type City = { name: string; count: number };
export type SearchIndex = {
  countries: [slug: string, name: string, iso: string, ranked: number, developers: number][];
  people: [login: string, name: string, country: number, id: number, late?: 1][];
};
/** A project someone works on, with their commits in the past year and the picture of its owner. */
export type Work = [name: string, commits: number, owner: number, late?: 1];
/** What the list of projects shows about each. */
export type ProjectRow = {
  name: string; owner: number; language: string | null; stars: number; forks: number;
  /** Commits in the past 30 days. */
  lately: number;
  late?: 1;
  /** Issues that are open for newcomers, and ones where help is asked for. */
  starter: number; help: number;
  /** How many ranked developers work on it, and the usernames and picture numbers of the first few. */
  hands: number; faces: [login: string, id: number][];
  /** The share of the past year's commits by the person who made most, as a percentage. Left out where it isn't known. */
  lead?: number;
  pushedAt: string;
};
