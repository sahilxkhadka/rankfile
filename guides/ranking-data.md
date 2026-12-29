---
title: GitHub ranking data as JSON, Markdown and badges
short: Use the rankings as data
description: Every ranking is a plain file you can fetch without a key. The addresses, the fields, and how to use them from a script or an AI assistant.
kind: rankfile
published: 2026-12-29
---
Every ranking on Rankfile is also a file. There is no key and no sign-up, and the files can be read from a browser on any site.

## Addresses

| What | Address |
| --- | --- |
| A country, everyone ranked | `/data/countries/japan.json` |
| The world's top {{world}} | `/data/world/score.json` |
| The same, by another measure | `/data/world/contributions.json`, `total`, `claude` or `followers` |
| A country as Markdown, top 100 | `/lists/japan.md` |
| The world as Markdown | `/lists/world.md` |
| Someone's badge | `/badge/japan/USERNAME.svg` |
| What is where, for AI assistants | `/llms.txt` |

All of them start with `https://rankfile.wanderpx.com`. A country's name is spelled as in the address of its page.

## Fields

Each person is one object. The numbers cover the past year unless they say otherwise.

| Field | Meaning |
| --- | --- |
| `login`, `name`, `id` | GitHub username, display name and account number |
| `score` | Overall score, out of 1,000 |
| `contributions` | Public contributions: commits, issues, pull requests and reviews |
| `private` | Private contributions, for people who show them |
| `activeDays`, `streak` | Days with a contribution, and the current streak |
| `followers`, `stars` | Followers, and stars on their ten most-starred repositories |
| `language` | The language they write most |
| `weeks` | Contributions in each of the last 53 weeks |
| `claude` | Commits that name Claude as co-author, and all commits in the same search. Missing if not checked yet |

## Examples

The five highest-ranked people in Kenya:

```bash
curl -s https://rankfile.wanderpx.com/data/countries/kenya.json | jq -r '.[:5][] | "\(.score) \(.login)"'
```

Everyone in Brazil who mostly writes Go:

```js
const people = await fetch('https://rankfile.wanderpx.com/data/countries/brazil.json').then((r) => r.json());
const gophers = people.filter((person) => person.language === 'Go');
```

## With an AI assistant

Give the assistant the Markdown address, for example `https://rankfile.wanderpx.com/lists/germany.md`, and ask your question. The file starts with the main facts in sentences and then lists 100 people in a table. That costs far less to read than a web page.

## Before you build on it

The files change once a month, so there is no reason to fetch them more often. When you publish something made with them, say which month it is from and link back. The score is ours, not GitHub's, and [the page on how it works](/how/) says what it can't see.
