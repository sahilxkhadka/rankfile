import { badge, type Badges } from '../src/lib/badge';

type Env = { ASSETS: { fetch(request: Request | URL): Promise<Response> } };
const BADGE = /^\/badge\/([a-z-]+)\/([\w-]+)\.svg$/;
const missing = () => new Response('No such badge', { status: 404 });

/**
 * Draws README badges when they are asked for: there are more of them than Cloudflare's free plan holds as files.
 * It only runs for /badge and for addresses that match nothing. Every page is a plain file and never gets here.
 */
export default {
  async fetch(request: Request, { ASSETS }: Env) {
    const { pathname, origin } = new URL(request.url);
    if (!pathname.startsWith('/badge/')) return ASSETS.fetch(request);
    const [, slug, login] = BADGE.exec(pathname) ?? [];
    if (!login) return missing();
    const found = await ASSETS.fetch(new URL(`/data/badges/${slug}.json`, origin));
    if (!found.ok) return missing();
    const { country, people }: Badges = await found.json();
    const standing = Object.hasOwn(people, login) ? people[login] : undefined;
    return new Response(badge(country, standing), { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
  },
};
