import { badge, type Badges } from '../../../src/lib/badge';

type Ask = { request: Request; params: { country: string; file: string }; env: { ASSETS: { fetch(address: URL): Promise<Response> } } };
const missing = () => new Response('No such badge', { status: 404 });

/**
 * Draws README badges when they are asked for, at /badge/<country>/<login>.svg: there are more of them than Cloudflare's
 * free plan holds as files. Every other address is a plain file and never gets here.
 */
export async function onRequestGet({ request, params: { country: slug, file }, env }: Ask) {
  const login = /^([\w-]+)\.svg$/.exec(file)?.[1];
  if (!login || !/^[a-z-]+$/.test(slug)) return missing();
  const found = await env.ASSETS.fetch(new URL(`/data/badges/${slug}.json`, request.url));
  if (!found.ok) return missing();
  const { country, people }: Badges = await found.json();
  const standing = Object.hasOwn(people, login) ? people[login] : undefined;
  return new Response(badge(country, standing), { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
}
