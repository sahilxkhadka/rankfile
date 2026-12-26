import { use } from 'react';

export type Claude = { commits: number; total: number; at: string };
export type User = {
  login: string; id: number; name: string; location: string; company: string; since: number; country?: string;
  followers: number; contributions: number; private: number; commits: number; prs: number; reviews: number; issues: number;
  stars: number; topRepo: { name: string; stars: number } | null; language: string | null;
  weeks: number[]; weekdays: number[]; activeDays: number; streak: number; longestStreak: number; momentum: number;
  score: number; claude?: Claude; before?: number | null; guest?: boolean; world?: number;
};
export type Country = {
  slug: string; name: string; iso: string; region: string; developers: number; ranked: number;
  checked: number; withClaude: number;
};
export type Index = { updatedAt: string | null; people: number; checked: number; withClaude: number; countries: Country[] };
export type World = { users: User[]; boards: Record<string, number[]> };
export type CountryFile = { slug: string; updatedAt: string; developers: number; entryFollowers: number; cities: { name: string; count: number }[]; users: User[] };
export type SearchRow = [login: string, name: string, country: string, id: number];

const cache = new Map<string, Promise<unknown>>();
export function load<T>(path: string): Promise<T> {
  let hit = cache.get(path);
  if (!hit) {
    hit = fetch(`./data/${path}.json`).then((response) => {
      if (!response.ok) throw new Error(`Couldn't load ${path} (${response.status})`);
      return response.json();
    });
    hit.catch(() => cache.delete(path));
    cache.set(path, hit);
  }
  return hit as Promise<T>;
}
export const useData = <T,>(path: string) => use(load<T>(path));
export const useIndex = () => useData<Index>('index');
export const useCountry = (slug: string | undefined) => useIndex().countries.find((c) => c.slug === slug);

export const num = (value: number) => value.toLocaleString('en-US');
export const compact = (value: number) => Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
export const flag = (iso: string) => String.fromCodePoint(...[...iso].map((ch) => 0x1f1a5 + ch.charCodeAt(0)));
export const signed = (value: number) => `${value > 0 ? '+' : ''}${num(value)}%`;
export const avatar = (id: number, size = 96) => `https://avatars.githubusercontent.com/u/${id}?s=${size}`;
/** A percentage once enough people are checked to mean something, plain counts before that. */
export const claudeUse = (c: Country) => (c.checked >= 30 ? `${Math.round((c.withClaude / c.checked) * 100)}%` : c.checked ? `${c.withClaude} of ${c.checked}` : 'Soon');

/** A country's name as it reads in a sentence: "in the Netherlands", but "in Nepal". */
export const inside = (name: string) => `in ${/^(United |Netherlands|Philippines|Bahamas|Gambia|Maldives|Central African|Dominican|Democratic|DR |Republic|Comoros|Seychelles|Solomon|Marshall)/.test(name) ? 'the ' : ''}${name}`;
