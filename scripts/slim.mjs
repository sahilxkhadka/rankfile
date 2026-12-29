// Runs after every build, and makes the site small enough for Cloudflare's free plan, which holds 20,000 files.
// Next writes three extra files beside each developer's page, for opening it without leaving the current one. That is
// 45,000 files, so they go, and a developer opens as a whole page instead (see src/lib/whole.ts).
import { readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

const OUT = path.join(import.meta.dirname, '..', 'out');
const LIMIT = 20_000;
const files = (folder) => readdirSync(folder, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => path.join(entry.parentPath, entry.name));

const developers = path.join(OUT, 'dev');
for (const country of readdirSync(developers, { withFileTypes: true })) {
  if (!country.isDirectory()) continue;
  for (const file of files(path.join(developers, country.name))) if (file.endsWith('.txt')) rmSync(file);
}
const left = files(OUT).length;
console.log(`${left.toLocaleString('en')} files. Cloudflare's free plan holds ${LIMIT.toLocaleString('en')}.`);
if (left > LIMIT) {
  console.error('Too many. Build fewer developer pages: PAGES in src/server/atlas.ts.');
  process.exit(1);
}
