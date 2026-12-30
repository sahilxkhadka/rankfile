/**
 * Developers, projects, languages and cities are stored as one file each, because the extra files that Next writes for opening a
 * page inside the current one are too many to host (see scripts/slim.mjs). Those files only repeat what the page itself carries,
 * so here it is read from the page instead, and the menu stays in place on the way there.
 */
export const isWhole = (path: string) => /^\/(dev|language|project\/[^?/]+|country\/[^?/]+)\/[^?/]/.test(path);

const CONTENT = /self\.__next_f\.push\((\[.+?\])\)<\/script>/gs;
const content = (page: string) => [...page.matchAll(CONTENT)].map(([, part]) => JSON.parse(part) as [number, string?]).filter(([kind]) => kind === 1).map(([, text]) => text).join('');

/** Pages fetched while their link was pointed at. */
const ahead = new Map<string, Promise<string | undefined>>();
const ENOUGH = 8;
const read = async (path: string) => { const answer = await fetch(path); return answer.ok ? content(await answer.text()) : undefined; };

/** Fetches a page that will probably be opened next. */
export function fetchAhead(href: string) {
  const path = `${process.env.BASE_PATH}${href.replace(/[?#].*/, '')}`;
  if (process.env.NODE_ENV !== 'production' || ahead.has(path)) return;
  ahead.set(path, read(path).catch(() => undefined));
  if (ahead.size > ENOUGH) ahead.delete(ahead.keys().next().value!);
}

const FILE = /index\.txt$/;
/** Answers Next's requests for the files that aren't there. Without an answer, Next opens the page the ordinary way. */
export function answerFromPages() {
  const ask = window.fetch;
  window.fetch = async (what, how) => {
    const url = what instanceof Request ? undefined : new URL(what, location.href);
    if (url?.origin !== location.origin || !FILE.test(url.pathname) || !isWhole(url.pathname.slice(process.env.BASE_PATH!.length))) return ask(what, how);
    const path = url.pathname.replace(FILE, '');
    const text = (await ahead.get(path)) ?? await read(path);
    const answer = new Response(text, { status: text ? 200 : 404, headers: { 'content-type': 'text/x-component' } });
    return Object.defineProperty(answer, 'url', { value: url.href });
  };
}
