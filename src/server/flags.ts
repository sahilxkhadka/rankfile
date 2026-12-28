import 'server-only';
import { readFileSync } from 'node:fs';
import path from 'node:path';

/** A country's flag drawn to fit a circle, packed into the page so it arrives with the picture it sits on. */
export const roundFlag = (iso: string) => {
  const svg = readFileSync(path.join(process.cwd(), 'node_modules/circle-flags/flags', `${iso.toLowerCase()}.svg`), 'utf8');
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};
