// Tells the search engines that listen (Bing, Yandex, Naver, Seznam and others, through indexnow.org) that the rankings are new.
// Bing's index is also what several AI assistants search. Google doesn't take part: it reads the sitemap by itself.
import { loadAll } from './lib/store.mjs';

const SITE = process.env.SITE_URL || 'https://rankfile.wanderpx.com';
/** Proves that whoever announces the site also runs it: the file of this name is in public/. */
const KEY = '7c1f0b6e4d2a49f8a3e5d9b80c64712f';
const WAIT = 60_000;

const fresh = loadAll().map((country) => country.updatedAt).sort().at(-1);
if (process.env.SINCE && fresh < process.env.SINCE) {
  console.log(`Nothing new since ${fresh}.`);
  process.exit();
}
const read = async () => (await fetch(`${SITE}/sitemap.xml`, { cache: 'no-store' })).text();

// The host builds the new pages while this waits.
let sitemap = await read();
for (let tries = 0; !sitemap.includes(fresh) && tries < 15; tries++) {
  await new Promise((done) => setTimeout(done, WAIT));
  sitemap = await read();
}
if (!sitemap.includes(fresh)) throw new Error(`The site still shows older rankings than ${fresh}.`);

// The rankings only. There are thousands of profiles, and search engines find those from here.
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url).filter((url) => !url.includes('/dev/'));
const answer = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
});
if (!answer.ok) throw new Error(`IndexNow answered ${answer.status}: ${await answer.text()}`);
console.log(`Announced ${urlList.length} pages (${answer.status}).`);
