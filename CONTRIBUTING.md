# Contributing

You need Node 22 or newer.

```sh
npm install
npm run dev     # the website, with the rankings in data/
npm test        # the ranking maths
npm run build   # type check and production build
```

## Where things are

| Path | What it holds |
|:--|:--|
| `config/countries.json` | Countries, their search terms and cities |
| `scripts/collect.mjs` | Reads GitHub and writes `data/countries` |
| `scripts/lib/metrics.mjs` | The score, streaks and rankings, shared with the website |
| `scripts/render.mjs` | Writes `rankings/` and the tables in the README |
| `scripts/site-data.mjs` | Prepares the website's data at build time |
| `src/` | The website |
| `src/components/ui/` | [shadcn/ui](https://ui.shadcn.com) components (Base UI version) in the site's colours |

`data/`, `rankings/` and the README's tables are generated. Change the scripts, not the files.

## Refreshing one country

```sh
GITHUB_TOKEN=... node scripts/collect.mjs --minutes 5 --only nepal
npm run render
```

A token without any scopes is enough.

## Adding a ranking

Add an entry to `LENSES` in `scripts/lib/metrics.mjs` and a sentence to `LENS_NOTES` in `src/lib/metrics.ts`. The website, the Markdown and the README pick it up.
