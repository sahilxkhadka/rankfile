import { readFileSync } from 'node:fs';
import path from 'node:path';
import { countries } from '@/server/atlas';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => countries().map(({ iso }) => ({ file: `${iso.toLowerCase()}.svg` }));

/** Each country's flag, drawn to fit a circle. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const svg = readFileSync(path.join(process.cwd(), 'node_modules/circle-flags/flags', (await params).file), 'utf8');
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
}
