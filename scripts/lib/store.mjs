import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (path, fallback) => (existsSync(join(ROOT, path)) ? JSON.parse(readFileSync(join(ROOT, path), 'utf8')) : fallback);

export const countries = read('config/countries.json');
export const settings = read('config/settings.json');
/** People who asked to be ranked although they aren't among their country's most-followed. */
export const guests = read('config/guests.json', []);
const optedOut = new Set(read('config/opt-out.json', []));

/** Opt-outs are stored as hashes so that the list itself names nobody. */
export const optOutHash = (login) => createHash('sha256').update(`wander-gitrank-${login.toLowerCase()}`).digest('hex');
export const isOptedOut = (login) => optedOut.has(optOutHash(login));

export const loadCountry = (slug) => read(`data/countries/${slug}.json`, null);

export function saveCountry(slug, data) {
  // One person per line keeps the git history readable.
  const { users, ...meta } = data;
  const head = JSON.stringify(meta).slice(0, -1);
  write(`data/countries/${slug}.json`, `${head},"users":[\n${users.map((u) => JSON.stringify(u)).join(',\n')}\n]}\n`);
}

export function write(path, text) {
  const full = join(ROOT, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, text);
}

/** Every loaded country, with opted-out people removed. */
export function loadAll() {
  return countries.flatMap((country) => {
    const data = loadCountry(country.slug);
    return data ? [{ ...country, ...data, users: data.users.filter((u) => !isOptedOut(u.login)) }] : [];
  });
}

/** One list of everyone; a person matching two countries is counted once. */
export function uniqueUsers(all) {
  const seen = new Map();
  for (const country of all) {
    for (const user of country.users) {
      if (!seen.has(user.login)) seen.set(user.login, { ...user, country: country.slug });
    }
  }
  return [...seen.values()];
}
