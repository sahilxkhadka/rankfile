---
title: GitHub profile badges that are worth adding
short: Badges worth adding
description: The three kinds of badges on GitHub, how to make your own with shields.io, and which ones tell a visitor something.
kind: profile
published: 2026-12-29
---
"GitHub badges" means three different things. Two of them GitHub gives you, and one you make yourself.

| Kind | Where it shows | How you get it |
| --- | --- | --- |
| Achievements | The sidebar of your profile | Automatically, [for things you do](/guides/github-achievements/) |
| Highlights, such as **Pro** | The sidebar of your profile | By belonging to a GitHub programme or plan |
| README badges | Wherever you put them | You add an image |

## Make your own with shields.io

[Shields.io](https://shields.io/badges) draws a badge from its address. The part after `/badge/` is the label, the message and the colour, separated by dashes:

```markdown
![Available for work](https://img.shields.io/badge/available-for_work-1f883d)
```

- An underscore becomes a space. For a real underscore write two, and for a real dash write two dashes.
- `?style=` takes `flat`, `flat-square`, `plastic`, `for-the-badge` or `social`.
- `?logo=` takes a name from [Simple Icons](https://simpleicons.org), such as `rust`, and `&logoColor=white` colours it.

To make a badge a link, wrap it:

```markdown
[![Read my blog](https://img.shields.io/badge/read-my_blog-0969da)](https://example.com)
```

## Which ones say something

A good badge tells a visitor a fact that changes or that they can check. On a project, that is the latest version, the licence, and whether the tests pass. On a profile, it is a number with a source:

- your [rank in your country](/guides/github-rank-badge/), which updates every month
- downloads of a package you maintain
- a sponsor link, if you take sponsors

A row of twenty technology logos does the opposite. The visitor learns nothing they couldn't see in your repositories, and the two projects you wanted them to open are now further down.

## Add your rank

{{badge}}

[Find yourself](/), press **Copy badge**, and paste it in your README.
