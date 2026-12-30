// Runs after every build, and makes the site small enough for Cloudflare's free plan, which holds 20,000 files.
// Next writes extra files beside each page, for opening it without leaving the current one. For developers, projects, languages and
// cities that is tens of thousands of files, so they go, and the browser reads the same from the page itself (see src/lib/whole.ts).
import { existsSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

const OUT = path.join(import.meta.dirname, '..', 'out');
const LIMIT = 20_000;
const files = (folder) => readdirSync(folder, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => path.join(entry.parentPath, entry.name));
/** The pages directly inside a page's folder. */
const inside = (...parts) => readdirSync(path.join(OUT, ...parts), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => path.join(OUT, ...parts, name)).filter((folder) => existsSync(path.join(folder, 'index.html')));
const folders = (...parts) => readdirSync(path.join(OUT, ...parts), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name);

const whole = [...inside('language'), ...['dev', 'country', 'project'].flatMap((kind) => folders(kind).flatMap((country) => inside(kind, country)))];
for (const file of whole.flatMap(files)) if (file.endsWith('.txt')) rmSync(file);

const left = files(OUT).length;
console.log(`${left.toLocaleString('en')} files. Cloudflare's free plan holds ${LIMIT.toLocaleString('en')}.`);
if (left > LIMIT) {
  console.error('Too many. Build fewer developer pages: PAGES in src/server/atlas.ts.');
  process.exit(1);
}
