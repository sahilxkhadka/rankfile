---
title: What llms.txt does, and what it doesn't
short: llms.txt, honestly
description: A small file that tells AI assistants what a site holds. Search engines ignore it, coding agents do read it. The evidence so far.
kind: ai
published: 2026-12-29
---
`llms.txt` is a Markdown file in the root of a website that says what the site is and links to its most useful pages. Jeremy Howard [proposed it](https://llmstxt.org) in September 2024. It's a convention, not a standard.

It won't put you in ChatGPT's answers. It can help an agent that is already on your site find the right page.

## What has been measured

| Who | What they found |
| --- | --- |
| Ahrefs, 137,210 sites, May 2026 | 97% of the files weren't requested once that month |
| Otterly, one site, 90 days | 84 of more than 62,100 visits by AI bots were to the file |
| SE Ranking, about 300,000 sites | No clear link between having one and being cited |

Google has said since 2025 that it doesn't use the file, and in June 2026 that keeping one neither helps nor hurts in Search. The tools that do ask for it are mostly coding agents: in Ahrefs' numbers, Claude Code is among the most frequent. ([A summary with the numbers](https://www.optimizely.com/field-notes/articles/does-llms-txt-work))

## Who should have one

- **Documentation, yes.** People point coding agents at docs all day.
- **Data, yes.** An agent that finds the file reads the numbers instead of guessing them from a page.
- **A shop or a blog, probably not.** It does no harm, but spend the hour on the pages.

## A good one is short

```markdown
# Project name

> One sentence on what this is.

What to know before using it, in two or three sentences.

## Docs

- [Getting started](https://example.com/start.md): install and first run
- [API](https://example.com/api.md): every endpoint, with examples
```

Link to Markdown versions of the pages if you can. They are a fraction of the size.

## What does get you cited

The same things that worked before: a page that answers one question, says so in its title, and gives the answer in the first paragraph, with numbers and a date. That is what assistants quote, and it reads better too.

We keep a file ourselves, [here](/llms.txt), because our rankings are the kind of data that agents get asked about. There is also [a longer one](/llms-full.txt) with all of these guides in it.
