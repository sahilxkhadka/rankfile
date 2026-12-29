import 'server-only';
import { cityBoards, claudeShare, livesIn, rankBy, type Row, type User } from '@pipeline/metrics.mjs';
import { loadAll, uniqueUsers, type StoredCountry } from '@pipeline/store.mjs';
import colors from '../../config/language-colors.json';
import type { Badges } from '@/lib/badge';
import { OVERALL, RANKINGS, lensOf } from '@/lib/lenses';
import { languagesOf } from '@/lib/tally';
import { workOf } from './work';
import type { City, Country, Language, Place, SearchIndex } from '@/lib/types';

// The only place that reads the collected data. Pages and data files all ask here.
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
 * How many people of each country get a page built ahead. Cloudflare's free plan holds 20,000 files, and these are most of them.
 * Everyone after them opens on one shared page, which looks them up.
 */
const PAGES = 100;

const stored = once(() => new Map(loadAll().map((c) => [c.slug, { ...c, users: c.users.map((u, i) => (i < PAGES ? u : { ...u, late: true })) }])));
const people = once(() => uniqueUsers([...stored().values()]));
const worldPlaces = once(() => new Map(rankBy(people(), OVERALL).map((u, i) => [u.login, i + 1])));

const slim = (u: User, country = u.country): Row => ({
  login: u.login, id: u.id, name: u.name, country, location: u.location, language: u.language,
  weeks: u.weeks, activeDays: u.activeDays, streak: u.streak, momentum: u.momentum, contributions: u.contributions, private: u.private, commits: u.commits,
  prs: u.prs, reviews: u.reviews, issues: u.issues, stars: u.stars, followers: u.followers, score: u.score,
  claude: u.claude && { commits: u.claude.commits, total: u.claude.total }, before: u.before, late: u.late,
});

/** Every covered country, by name. */
export const countries = once((): Country[] => [...stored().values()].map(({ slug, name, iso, developers, users }) => (
  { slug, name, iso, developers, ranked: users.length }
)).sort((a, b) => a.name.localeCompare(b.name)));

export const totals = once(() => ({
  people: people().length,
  countries: stored().size,
  updatedAt: [...stored().values()].map((c) => c.updatedAt).sort().at(-1) ?? new Date(0).toISOString(),
}));

/** The top of the world for one way of ranking. */
export const WORLD = 200;
export const worldBoard = (key: string, count = WORLD) => rankBy(people(), lensOf(key)).slice(0, count).map((u) => slim(u));

export const rowsOf = (slug: string) => stored().get(slug)?.users.map((u) => slim(u, slug)) ?? [];

/** A language's colour on GitHub. */
export const colorOf = (language: string | null) => (colors as Record<string, string>)[language ?? ''] ?? '#8b949e';

/** What people mostly write, most common first. */
export const languages = (users: Row[]): Language[] => languagesOf(users).map(([name, count]) => ({ name, count, color: colorOf(name) }));

/** How many of a ranking come with the page. The rest download behind it. */
const FIRST = 25;

export function countryPage(slug: string) {
  const c = stored().get(slug);
  const country = countries().find((entry) => entry.slug === slug);
  if (!c || !country) return undefined;
  const cities: City[] = cityBoards(c.users, c.cities).slice(0, 12);
  return { country, cities, languages: languages(c.users), rows: rowsOf(slug).slice(0, FIRST), entryFollowers: c.entryFollowers, updatedAt: c.updatedAt };
}

const standings = perCountry((c) => RANKINGS.map((lens) => {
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
    user, work: workOf(login).slice(0, 6), rank: at + 1, world: worldPlaces().get(login)!, updatedAt: c.updatedAt,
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

/** Every country by the part of the world it is in. */
export const regions = once(() => {
  const found = new Map<string, Place[]>();
  for (const { slug, name, iso } of countries()) { const { region } = stored().get(slug)!; found.set(region, [...(found.get(region) ?? []), { slug, name, iso }]); }
  return [...found].sort(([a], [b]) => a.localeCompare(b));
});
export const regionOf = (slug: string) => regions().find(([, places]) => places.some((place) => place.slug === slug))!;

/** A shorter ranking with a page of its own: everyone who mostly writes one language, or who lives in one city. */
export type Topic = { kind: 'language' | 'city'; slug: string; name: string; count: number };

const SPELLED: Record<string, string> = { '#': ' sharp', '+': ' plus' };
export const slugOf = (name: string) => name.normalize('NFD').replace(/\p{M}/gu, '').replace(/[#+]/g, (sign) => SPELLED[sign]).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const topic = (kind: Topic['kind'], { name, count }: { name: string; count: number }): Topic => ({ kind, slug: slugOf(name), name, count });

/** A list needs this many people before it gets a page of its own. */
const LEAST = { country: 20, world: 50 };

/** The languages with a page for the whole world. */
export const worldLanguages = once(() => languagesOf(people()).map(([name, count]) => topic('language', { name, count })).filter(({ count }) => count >= LEAST.world));
export const languagePeople = (name: string) => rankBy(people().filter((u) => u.language === name), OVERALL).map((u) => slim(u));

const topics = perCountry((c): Topic[] => {
  const found = [
    ...languagesOf(c.users).map(([name, count]) => topic('language', { name, count })),
    // A city that is nearly the whole country would only repeat its page.
    ...cityBoards(c.users, c.cities).filter(({ count }) => count < c.users.length * 0.8).map((city) => topic('city', city)),
  ].filter(({ count }) => count >= LEAST.country);
  return found.filter(({ slug }, i) => found.findIndex((other) => other.slug === slug) === i);
});
export const topicsOf = (slug: string) => topics(stored().get(slug)!);

export function topicPage(slug: string, name: string) {
  const c = stored().get(slug)!;
  const found = topics(c).find((entry) => entry.slug === name);
  if (!found) return undefined;
  return { topic: found, country: { slug, name: c.name, iso: c.iso }, people: rowsOf(slug).filter((u) => (found.kind === 'city' ? livesIn(u.location, found.name) : u.language === found.name)) };
}

/** Everyone with everything known about them, best first. */
export const everybody = once(() => rankBy(people(), OVERALL));
export const countryFacts = once(() => [...stored().values()].map(({ slug, name, entryFollowers, users }) => ({ slug, name, entryFollowers, language: languagesOf(users)[0]?.[0] })));
/** Everyone, for facts about the world. */
export const worldPeople = once(() => everybody().map((u) => slim(u)));

/** What a country's README badges say. */
export function badges(slug: string): Badges {
  const { name, users } = stored().get(slug)!;
  return { country: name, people: Object.fromEntries(users.map((u, i) => [u.login, [i + 1, u.score, Math.round(claudeShare(u) ?? 0)]])) };
}

/** What search needs, as short rows, best first: people name their country by its position in the list. */
export const searchIndex = once((): SearchIndex => {
  const at = new Map(countries().map((c, i) => [c.slug, i]));
  return {
    countries: countries().map((c) => [c.slug, c.name, c.iso, c.ranked, c.developers]),
    people: rankBy(people(), OVERALL).map((u) => {
      const hit = [u.login, u.name === u.login ? '' : u.name, at.get(u.country)!, u.id] as const;
      return u.late ? [...hit, 1] : [...hit];
    }),
  };
});
