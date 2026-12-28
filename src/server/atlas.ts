import 'server-only';
import { LENSES, claudeCommits, cityBoards, rankBy, type Row, type User } from '@pipeline/metrics.mjs';
import { loadAll, uniqueUsers, type StoredCountry } from '@pipeline/store.mjs';
import colors from '../../config/language-colors.json';
import { languagesOf } from '@/lib/tally';
import type { City, Country, Language, SearchIndex } from '@/lib/types';

// The only place that reads the collected data. Pages, data files and badges all ask here.
// Everything is worked out once per build worker and kept, because thousands of pages share it.
const once = <T,>(make: () => T) => {
  let made: { value: T } | undefined;
  return () => (made ??= { value: make() }).value;
};
const perCountry = <T,>(make: (stored: StoredCountry) => T) => {
  const made = new Map<string, T>();
  return (stored: StoredCountry) => {
    if (!made.has(stored.slug)) made.set(stored.slug, make(stored));
    return made.get(stored.slug)!;
  };
};

/**
 * How many people of each country get a page built ahead. GitHub Pages holds 1 GB, and these pages are most of it.
 * Everyone after them opens on one shared page, which looks them up.
 */
const PAGES = 100;

const stored = once(() => new Map(loadAll().map((c) => [c.slug, { ...c, users: c.users.map((u, i) => (i < PAGES ? u : { ...u, late: true })) }])));
const people = once(() => uniqueUsers([...stored().values()]));
const worldPlaces = once(() => new Map(rankBy(people(), LENSES[0]).map((u, i) => [u.login, i + 1])));

const slim = (u: User, country = u.country): Row => ({
  login: u.login, id: u.id, name: u.name, country, location: u.location, language: u.language,
  weeks: u.weeks, activeDays: u.activeDays, streak: u.streak, momentum: u.momentum, contributions: u.contributions, private: u.private, commits: u.commits,
  reviews: u.reviews, stars: u.stars, followers: u.followers, score: u.score,
  claude: u.claude && { commits: u.claude.commits, total: u.claude.total }, before: u.before, late: u.late,
});

/** How many have been checked for commits with Claude, and how many of those have any. */
const withClaude = (users: User[]) => ({ checked: users.filter((u) => u.claude).length, withClaude: users.filter((u) => claudeCommits(u) > 0).length });

/** Every covered country, by name. */
export const countries = once((): Country[] => [...stored().values()].map((c) => {
  const { slug, name, iso, region, developers, users } = c;
  return { slug, name, iso, region, developers, ranked: users.length, ...withClaude(users) };
}).sort((a, b) => a.name.localeCompare(b.name)));

export const totals = once(() => ({
  people: people().length,
  ...withClaude(people()),
  countries: stored().size,
  updatedAt: [...stored().values()].map((c) => c.updatedAt).sort().at(-1) ?? new Date(0).toISOString(),
}));

/** The top of the world for one way of ranking. */
export const WORLD = 200;
export const worldBoard = (key: string, count = WORLD) => rankBy(people(), LENSES.find((lens) => lens.key === key)!).slice(0, count).map((u) => slim(u));

export const rowsOf = (slug: string) => stored().get(slug)?.users.map((u) => slim(u, slug)) ?? [];

const speak = (users: User[]): Language[] => languagesOf(users).map(([name, count]) => ({ name, count, color: (colors as Record<string, string>)[name] ?? '#8b949e' }));
/** What everyone ranked mostly writes, most common first. */
export const worldLanguages = once(() => speak(people()));

/** How many of a ranking come with the page. The rest download behind it. */
const FIRST = 25;

/** A country's place in the world by how many developers it has. */
const bySize = once(() => new Map([...countries()].sort((a, b) => b.developers - a.developers).map((c, i) => [c.slug, i + 1])));

export function countryPage(slug: string) {
  const c = stored().get(slug);
  const country = countries().find((entry) => entry.slug === slug);
  if (!c || !country) return undefined;
  const cities: City[] = cityBoards(c.users, c.cities).slice(0, 12);
  return { country, cities, languages: speak(c.users), size: bySize().get(slug)!, rows: rowsOf(slug).slice(0, FIRST), entryFollowers: c.entryFollowers, updatedAt: c.updatedAt };
}

const standings = perCountry((c) => LENSES.map((lens) => {
  const list = rankBy(c.users, lens);
  return { lens, of: list.length, places: new Map(list.map((u, i) => [u.login, i + 1])) };
}));

export type Profile = NonNullable<ReturnType<typeof profile>>;
export function profile(slug: string, login: string) {
  const c = stored().get(slug);
  const at = c?.users.findIndex((u) => u.login === login) ?? -1;
  if (!c || at < 0) return undefined;
  const user = c.users[at];
  return {
    user, rank: at + 1, world: worldPlaces().get(login)!, updatedAt: c.updatedAt,
    country: { slug, name: c.name, iso: c.iso },
    /** The four people closest to them in the ranking: two on each side, except at its ends. */
    near: c.users.map(({ login, id, score, late }, i) => ({ login, id, score, late, place: i + 1 }))
      .slice(Math.max(0, Math.min(at - 2, c.users.length - 5))).slice(0, 5).filter(({ place }) => place !== at + 1),
    /** Their place in every ranking but Overall, where they have one. Without shared private work, counting it changes nothing for them. */
    ranks: standings(c).slice(1).flatMap(({ lens, of, places }) => {
      const place = places.get(login);
      return place && (lens.key !== 'total' || user.private) ? [{ key: lens.key, place, of }] : [];
    }),
  };
}

export const everyone = once(() => [...stored().values()].flatMap((c) => c.users.map((u, i) => ({ country: c.slug, name: c.name, user: u, rank: i + 1 }))));

/** The people of a country whose page isn't built ahead, by username. */
export const latecomers = (slug: string) => Object.fromEntries((stored().get(slug)?.users ?? []).filter((u) => u.late).map((u) => [u.login, profile(slug, u.login)!]));

/** What search needs, as short rows, best first: people name their country by its position in the list. */
export const searchIndex = once((): SearchIndex => {
  const at = new Map(countries().map((c, i) => [c.slug, i]));
  return {
    countries: countries().map((c) => [c.slug, c.name, c.iso, c.ranked, c.developers]),
    people: rankBy(people(), LENSES[0]).map((u) => {
      const hit = [u.login, u.name === u.login ? '' : u.name, at.get(u.country)!, u.id] as const;
      return u.late ? [...hit, 1] : [...hit];
    }),
  };
});
