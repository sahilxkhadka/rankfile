import 'server-only';
import type { Row, User } from '@pipeline/metrics.mjs';
import { everybody, regionOf } from './atlas';

type Person = { login: string; id: number; country: string };
export type Pairing = { title: string; people: [Person, Person] };
type Known = ReturnType<typeof everybody>[number];

const short = ({ login, id, country }: Known): Person => ({ login, id, country });
const best = (people: Known[], of: (u: Row) => number) => [...people].sort((a, b) => of(b) - of(a));

/** Six comparisons worth opening, picked anew from every refresh. Nobody is in two of them. */
export function pairings(): Pairing[] {
  const used = new Set<string>();
  const found: Pairing[] = [];
  const add = (title: string, a?: Known, b?: Known) => {
    if (!a || !b) return;
    used.add(a.login).add(b.login);
    found.push({ title, people: [short(a), short(b)] });
  };
  const free = () => everybody().filter((u) => !used.has(u.login));
  const writes = (language: string) => free().find((u: User) => u.language === language);
  add("The world's top two", ...everybody());
  add('Best in Rust, best in Go', writes('Rust'), writes('Go'));
  add('Most code reviews', ...best(free(), (u) => u.reviews));
  add('Longest streaks running', ...best(free(), (u) => u.streak));
  add('Most stars', ...best(free(), (u) => u.stars));
  // Two people with the same score who live in different parts of the world.
  const top = free().slice(0, 400);
  const one = top.find((u, i) => top[i + 1]?.score === u.score && regionOf(u.country)[0] !== regionOf(top[i + 1].country)[0]);
  add('Equal, a world apart', one, one && top[top.indexOf(one) + 1]);
  return found;
}
