import { at } from '@/lib/site';
import { guides } from '@/server/guides';

export const dynamic = 'force-static';

const safe = (text: string) => text.replace(/[&<>"]/g, (sign) => `&#${sign.charCodeAt(0)};`);

/** The guides, for feed readers. */
export const GET = () => new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Rankfile guides</title><link>${at('/guides/')}</link><atom:link href="${at('/feed.xml')}" rel="self" type="application/rss+xml"/><description>Guides to GitHub profiles, AI coding tools and what the numbers say</description><language>en</language>
${guides().map(({ slug, title, description, published }) => `<item><title>${safe(title)}</title><link>${at(`/guides/${slug}/`)}</link><guid>${at(`/guides/${slug}/`)}</guid><description>${safe(description)}</description><pubDate>${new Date(published).toUTCString()}</pubDate></item>`).join('\n')}
</channel></rss>
`, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
