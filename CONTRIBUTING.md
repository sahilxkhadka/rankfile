# Contributing

You need Node 22 or newer.

```sh
npm install
npm run dev        # the website, with the rankings in data/
npm test           # the ranking maths
npm run typecheck  # types
npm run build      # every page as a plain file, in out/
```

## Where things are

| Path | What it holds |
|:--|:--|
| `config/countries.json` | Countries, their search terms and cities |
| `scripts/collect.mjs` | Reads GitHub and writes `data/countries` |
| `scripts/lib/metrics.mjs` | The score, streaks and rankings, shared with the website |
| `scripts/render.mjs` | Writes `rankings/` and the tables in the README |
| `src/app/` | The website's addresses ([Next.js](https://nextjs.org) App Router). Each page picks its data and features and does little else |
| `src/server/` | Reads `data/` at build time. Nothing here reaches the browser |
| `src/features/` | One folder per part of the site: home, rankings, profile, compare, search and the shell around them |
| `src/components/` | Pieces that more than one feature uses |
| `src/components/ui/` | [shadcn/ui](https://ui.shadcn.com) components (Base UI version) in the site's colours |
| `functions/` | The function that draws README badges |
| `src/styles/` | One stylesheet per feature, loaded only by the pages that use it. Every colour is in `themes.css` |

`data/`, `rankings/` and the README's tables are generated. Change the scripts, not the files.

## Colours and type

The site wears GitHub's own colours and typeface, in light and dark. They are two blocks of names in `src/styles/themes.css`, and nothing else in the site names a colour or a typeface.

## How the website is built

`npm run build` writes every country and the first 100 developers of each as their own HTML pages, so search engines can read them and any static host can serve them. Everyone else opens on one shared page that looks them up.

It is hosted on [Cloudflare Pages](https://developers.cloudflare.com/pages/), set up in `wrangler.jsonc`:

- Pages, pictures and data are plain files. The free plan holds 20,000 of them, so `scripts/slim.mjs` drops the ones the site can do without, and stops the build if there are still too many.
- `functions/badge/` draws the README badges when they are asked for. It is the only code that runs on a server.

`npm run serve` runs the built site the way Cloudflare does. The site lives at https://rankfile.wanderpx.com. To move it, change the default of `SITE_URL` in `next.config.ts`: the sitemap, link previews and copied badges all follow it.

## Refreshing one country

```sh
GITHUB_TOKEN=... node scripts/collect.mjs --minutes 5 --only japan
npm run render
```

A token without any scopes is enough.

## Adding a ranking

Add an entry to `LENSES` in `scripts/lib/metrics.mjs` and a sentence to `ABOUT` in `src/lib/lenses.ts`. The website, the Markdown and the README pick it up.
