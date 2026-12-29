---
title: How to find GitHub developers by country, city and language
short: Find developers
description: GitHub's search can filter people by location, language and followers. The qualifiers that work, their limits, and faster ways.
kind: profile
published: 2026-12-29
---
GitHub's search finds people as well as code. Type this in the search box and choose **Users** in the results:

```text
location:kenya language:python followers:>50
```

## The qualifiers that matter

| Write | To find people |
| --- | --- |
| `location:"south korea"` | whose profile location contains these words |
| `language:rust` | whose own repositories are mostly in this language |
| `followers:>=100` or `followers:10..50` | with this many followers |
| `repos:>20` | with this many repositories |
| `created:<2015-01-01` | who joined before a date |
| `is:sponsorable` | who can be sponsored |
| `type:user` | who are people, not organisations |

Sort by **Most followers** in the menu above the results. ([GitHub's list](https://docs.github.com/en/search-github/searching-on-github/searching-users))

From the command line, with [GitHub's own tool](https://cli.github.com):

```bash
gh api -X GET search/users -f q='location:kenya language:python' -f sort=followers --jq '.items[].login'
```

## What it can't do

- **Location is free text.** Someone who writes "Nairobi" isn't found by `location:kenya`. You need a search for every city.
- **It shows 1,000 results at most**, however many it finds.
- **It can't sort by activity.** Followers are the only order that means much, and many people with followers stopped years ago: {{idle}} of the {{people}} we rank made no public contribution in the past year.

## Or start from a ranking

Rankfile runs those searches for {{countries}} countries and their cities, then ranks people by what they did in the past year. You can go straight to:

- [every country](/rankings/#browse), with cities and languages on each country's page
- [a language, worldwide](/language/rust/)
- [the same as files](/guides/ranking-data/), if you want to filter them yourself

If you write to someone you found this way, say how you found them and why them. A profile is public so that people can see the work, not as an invitation to a mailing list.
