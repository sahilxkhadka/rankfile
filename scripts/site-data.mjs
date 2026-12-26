#!/usr/bin/env node
// Prepares what the website loads: public/data and public/badge. Nothing here is committed.
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { LENSES, cityBoards, claudeCommits, claudeShare, rankBy } from './lib/metrics.mjs';
import { ROOT, loadAll, uniqueUsers, write } from './lib/store.mjs';

const all = loadAll();
const people = uniqueUsers(all);
for (const dir of ['public/data', 'public/badge']) rmSync(join(ROOT, dir), { recursive: true, force: true });
const out = (path, value) => write(`public/data/${path}`, JSON.stringify(value));

out('index.json', {
  updatedAt: all.map((c) => c.updatedAt).sort().at(-1) ?? null,
  people: people.length,
  checked: people.filter((u) => u.claude).length,
  withClaude: people.filter((u) => claudeCommits(u) > 0).length,
  countries: all.map((c) => {
    const checked = c.users.filter((u) => u.claude);
    return {
      slug: c.slug, name: c.name, iso: c.iso, region: c.region,
      developers: c.developers, ranked: c.users.length,
      checked: checked.length, withClaude: checked.filter((u) => claudeCommits(u) > 0).length,
    };
  }),
});

// World boards: each lens lists positions in one shared list of people.
const pool = new Map();
const boards = {};
for (const lens of LENSES) {
  boards[lens.key] = rankBy([...people], lens).slice(0, 200).map((user) => {
    if (!pool.has(user.login)) pool.set(user.login, { index: pool.size, user });
    return pool.get(user.login).index;
  });
}
// Everyone's place among all ranked developers, shown in their passport.
const world = new Map(rankBy([...people], LENSES[0]).map((user, i) => [user.login, i + 1]));
out('world.json', { users: [...pool.values()].map((p) => p.user), boards });
out('search.json', people.map((u) => [u.login, u.name === u.login ? '' : u.name, u.country, u.id]));
for (const c of all) out(`countries/${c.slug}.json`, { slug: c.slug, updatedAt: c.updatedAt, developers: c.developers, entryFollowers: c.entryFollowers, cities: cityBoards(c.users, c.cities).slice(0, 12), users: c.users.map((u) => ({ ...u, world: world.get(u.login) })) });

// README badges: badge/<login>.svg
for (const c of all) {
  c.users.forEach((u, i) => {
    const left = `${c.name} #${i + 1}`;
    const share = claudeShare(u) ?? 0;
    const right = share >= 1 ? `score ${u.score} · Claude ${Math.round(share)}%` : `score ${u.score}`;
    const w1 = Math.round(left.length * 6.8 + 34);
    const w2 = Math.round(right.length * 6.6 + 18);
    write(`public/badge/${c.slug}/${u.login}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${w1 + w2}" height="24" role="img" aria-label="Wander GitRank: ${left}, ${right}"><clipPath id="r"><rect width="${w1 + w2}" height="24" rx="5"/></clipPath><g clip-path="url(#r)" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11"><rect width="${w1}" height="24" fill="#ffc61a"/><rect x="${w1}" width="${w2}" height="24" fill="#0f1c24"/><path d="M8 9l2.5 7L14 9l3.5 7L20 9" fill="none" stroke="#0f1c24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><text x="27" y="16" font-weight="bold" fill="#0f1c24">${left}</text><text x="${w1 + 9}" y="16" fill="#fff">${right}</text></g></svg>`);
  });
}
console.log(`Site data: ${people.length} people, ${all.length} countries`);
