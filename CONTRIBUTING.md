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

- `config/countries.json`: Countries, their search terms and cities
- `scripts/collect.mjs`: Reads GitHub and writes `data/countries`
- `scripts/projects.mjs`: Finds the most starred, forked and active open source projects and the ones that ranked people work on, and writes `data/projects.json`
- `scripts/lib/projects.mjs`: Which projects get a page, and the lists they are in, shared with the website
- `scripts/lib/metrics.mjs`: The score, streaks and rankings, shared with the website
- `scripts/render.mjs`: Writes `rankings/` and the tables in the README
- `scripts/lib/drawing.mjs`: Draws the headers, tabs and place marks of those pages. Text is drawn from `letters.json`, because GitHub shows an SVG without web fonts
- `docs/flags/`: A round flag for each country, from circle-flags. A new country needs its file here
- `guides/`: The articles on the website, a Markdown file each
- `src/app/`: The website's addresses ([Next.js](https://nextjs.org) App Router). Each page picks its data and features and does little else
- `src/server/`: Reads `data/` at build time. Nothing here reaches the browser
- `src/features/`: One folder per part of the site: home, rankings, profile, projects, compare, search and the shell around them
- `src/components/`: Pieces that more than one feature uses
- `src/components/ui/`: [shadcn/ui](https://ui.shadcn.com) components (Base UI version) in the site's colours
- `functions/`: The function that draws README badges
- `src/styles/`: One stylesheet per feature, loaded only by the pages that use it. Every colour is in `themes.css`

`data/`, `rankings/` and the README's tables are generated. Change the scripts, not the files.

## Colours and type

The site wears GitHub's own colours and typeface, in light and dark. They are two blocks of names in `src/styles/themes.css`, and nothing else in the site names a colour or a typeface.

## How the website is built

`npm run build` writes every country and the first 100 developers of each as their own HTML pages, and every project, so search engines can read them and any static host can serve them. Everyone else opens on one shared page that looks them up.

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

## Writing a guide

Add a Markdown file to `guides/`. Its name is its address, and the block at the top holds:

- `title`: The question people would type, and the page's heading
- `short`: Its name in lists
- `description`: One or two sentences for lists and search results
- `kind`: The group it belongs to, from `KINDS` in `src/server/guides.ts`
- `published`: The date, as `2026-12-29`

Answer the question in the first paragraph, and link to where you checked a claim. Don't type a number from our data: `{{name}}` puts in one from `src/server/facts.ts`, so it stays right after every refresh. The list, sitemap, feed, link preview and plain-text version follow by themselves.

## Adding a ranking

Add an entry to `LENSES` in `scripts/lib/metrics.mjs` and a sentence to `ABOUT` in `src/lib/lenses.ts`. The website, the Markdown and the README pick it up.
