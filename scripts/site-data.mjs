#!/usr/bin/env node
// Prepares what the website loads: public/data and public/badge. Nothing here is committed.
import { createRequire } from 'node:module';
import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { feature } from 'topojson-client';
import { LENSES, cityBoards, claudeCommits, claudeShare, rankBy } from './lib/metrics.mjs';
import { ROOT, countries, loadAll, uniqueUsers, write } from './lib/store.mjs';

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
    const { login, id, name, score, weeks } = c.users[0];
    return {
      slug: c.slug, name: c.name, iso: c.iso, region: c.region, lat: c.lat, lng: c.lng,
      developers: c.developers, ranked: c.users.length, entryFollowers: c.entryFollowers,
      checked: checked.length, withClaude: checked.filter((u) => claudeCommits(u) > 0).length,
      average: Math.round(c.users.reduce((s, u) => s + u.score, 0) / c.users.length),
      top: { login, id, name, score, weeks },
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
out('world.json', { users: [...pool.values()].map((p) => p.user), boards });
out('search.json', people.map((u) => [u.login, u.name === u.login ? '' : u.name, u.country, u.id]));
for (const c of all) out(`countries/${c.slug}.json`, { slug: c.slug, updatedAt: c.updatedAt, developers: c.developers, entryFollowers: c.entryFollowers, cities: cityBoards(c.users, c.cities).slice(0, 12), users: c.users });

// Land as evenly spaced dots, each knowing its country, for the globe.
const world = JSON.parse(readFileSync(createRequire(import.meta.url).resolve('world-atlas/countries-50m.json'), 'utf8'));
const shapes = feature(world, world.objects.countries).features.filter((f) => f.id !== '010').map((f) => {
  const polygons = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  return polygons.map((rings) => {
    const lngs = rings[0].map((p) => p[0]);
    const lats = rings[0].map((p) => p[1]);
    return { id: f.id, rings, box: [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)] };
  });
}).flat();
const inside = (x, y, ring) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};
const indexOf = new Map(countries.map((c, i) => [c.ccn3, i]));
const dots = [];
const total = 42000;
for (let i = 0; i < total; i++) {
  const lat = (Math.asin(1 - (2 * (i + 0.5)) / total) * 180) / Math.PI;
  const lng = ((i * 137.50776405) % 360) - 180;
  const shape = shapes.find((s) => lng >= s.box[0] && lng <= s.box[2] && lat >= s.box[1] && lat <= s.box[3] && s.rings.reduce((hit, ring) => hit !== inside(lng, lat, ring), false));
  if (shape) dots.push(Math.round(lat * 10), Math.round(lng * 10), indexOf.get(shape.id) ?? -1);
}
out('land.json', { slugs: countries.map((c) => c.slug), dots });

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
console.log(`Site data: ${people.length} people, ${all.length} countries, ${dots.length / 3} land dots`);
