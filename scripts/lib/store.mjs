import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { derive } from './metrics.mjs';
import { placeFinder } from './places.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (path, fallback) => (existsSync(join(ROOT, path)) ? JSON.parse(readFileSync(join(ROOT, path), 'utf8')) : fallback);

export const countries = read('config/countries.json');
export const places = placeFinder(countries);
export const settings = read('config/settings.json');
/** People who asked to be ranked although they aren't among their country's most-followed. */
export const guests = read('config/guests.json', []);
const optedOut = new Set(read('config/opt-out.json', []));

/** Opt-outs are stored as hashes so that the list itself names nobody. */
export const optOutHash = (login) => createHash('sha256').update(`rankfile-${login.toLowerCase()}`).digest('hex');
export const isOptedOut = (login) => optedOut.has(optOutHash(login));

/** Whether someone may appear in a country's ranking. */
export const isListed = (user, slug) => !isOptedOut(user.login) && places.belongs(user.location, slug);

export const byScore = (a, b) => b.score - a.score || a.login.localeCompare(b.login);

/** The last good ranking, or null. Filtered here too, so a new rule or opt-out counts at once. */
export function loadCountry(slug) {
  const data = read(`data/countries/${slug}.json`, null);
  return data && { ...data, users: data.users.filter((user) => isListed(user, slug)).map(derive).sort(byScore) };
}

/** Why a fresh result can't replace the published one, or null when it can. */
export function problemWith(data, before) {
  if (!Array.isArray(data.users) || data.users.length === 0) return 'no one found';
  if (new Set(data.users.map((u) => u.login)).size !== data.users.length) return 'someone is listed twice';
  if (data.users.some((u) => !u.login || !Number.isFinite(u.score) || !Array.isArray(u.weeks))) return 'incomplete rows';
  if (before && data.users.length < before.users.length / 2) return `only ${data.users.length} people, down from ${before.users.length}`;
  // GitHub sometimes answers with empty calendars. Nobody active in a whole country means bad data.
  if (before?.users.some((u) => u.contributions > 0) && data.users.every((u) => u.contributions === 0)) return 'every calendar is empty';
  return null;
}

export function saveCountry(slug, data) {
  const problem = problemWith(data, loadCountry(slug));
  if (problem) throw new Error(problem);
  // One person per line keeps the git history readable.
  const { users, ...meta } = data;
  const head = JSON.stringify(meta).slice(0, -1);
  write(`data/countries/${slug}.json`, `${head},"users":[\n${users.map((u) => JSON.stringify(u)).join(',\n')}\n]}\n`);
}

/** The projects that ranked people work on, or null before the first collection. */
export const loadProjects = () => read('data/projects.json', null);
export function saveProjects({ projects, ...meta }, before) {
  if (!projects.length || projects.length < (before?.projects.length ?? 0) / 2) throw new Error(`only ${projects.length} projects, keeping the last version`);
  write('data/projects.json', `${JSON.stringify(meta).slice(0, -1)},"projects":[\n${projects.map((p) => JSON.stringify(p)).join(',\n')}\n]}\n`);
}

export function write(path, text) {
  const full = join(ROOT, path);
  mkdirSync(dirname(full), { recursive: true });
  // Write beside the file, then swap, so an interrupted run never leaves half a file.
  writeFileSync(`${full}.tmp`, text);
  renameSync(`${full}.tmp`, full);
}

/** Makes a folder hold exactly these files. One that is no longer written goes away. */
export function writeFolder(folder, files) {
  for (const [path, text] of files) write(`${folder}/${path}`, text);
  for (const entry of readdirSync(join(ROOT, folder), { recursive: true, withFileTypes: true })) {
    const path = join(entry.parentPath, entry.name);
    if (entry.isFile() && !files.has(relative(join(ROOT, folder), path).replaceAll('\\', '/'))) rmSync(path);
  }
}

/** Every collected country. */
export function loadAll() {
  return countries.flatMap((country) => {
    const data = loadCountry(country.slug);
    return data ? [{ ...country, ...data }] : [];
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
