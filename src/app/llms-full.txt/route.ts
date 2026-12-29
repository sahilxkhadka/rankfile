import { asText, guides } from '@/server/guides';
import { introduction } from '@/server/introduction';

export const dynamic = 'force-static';

/** Everything on the site that isn't a list of people, in one file for assistants. */
export const GET = () => new Response(`${introduction()}\n\n${guides().map(asText).join('\n---\n\n')}`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
