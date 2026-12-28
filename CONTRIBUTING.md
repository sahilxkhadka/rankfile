# Contributing

You need Node 22 or newer.

```sh
npm install
npm run dev        # the website, with the rankings in data/
npm test           # the ranking maths
npm run typecheck  # types
npm run build      # every page as a plain file, in out/ (about two minutes)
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
| `src/styles/` | One stylesheet per feature, loaded only by the pages that use it. Every colour is in `themes.css` |

`data/`, `rankings/` and the README's tables are generated. Change the scripts, not the files.

## Colours and type

There are two looks, GitHub (the default) and airport, each in light and dark. They are four blocks of named colours and typefaces in `src/styles/themes.css`, and nothing else in the site names one. To add a look, copy a pair of blocks and offer it in `src/features/shell/Theme.tsx`.

## How the website is built

There is no server. `npm run build` writes every country and developer as its own HTML page, so search engines can read them and any static host can serve them. Two variables tell the build where it will live:

| Variable | Example | Needed when |
|:--|:--|:--|
| `SITE_URL` | `https://you.github.io/wander-gitrank` | Always, for the sitemap and link previews |
| `BASE_PATH` | `/wander-gitrank` | The site is served from a folder |

GitHub Pages allows 1 GB, and developer pages are most of it, so check `du -sh out` after adding to them.

## Refreshing one country

```sh
GITHUB_TOKEN=... node scripts/collect.mjs --minutes 5 --only nepal
npm run render
```

A token without any scopes is enough.

## Adding a ranking

Add an entry to `LENSES` in `scripts/lib/metrics.mjs` and a sentence to `LENS_NOTES` in `src/lib/lenses.ts`. The website, the Markdown and the README pick it up.
