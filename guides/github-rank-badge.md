---
title: Add a GitHub rank badge to your profile README
short: Add your rank badge
description: A small badge that shows your place among your country's GitHub developers and keeps itself up to date. One line of Markdown.
kind: rankfile
published: 2026-12-29
---
The badge shows your place in your country, your score, and the share of your commits made with Claude if you have any. It looks like this:

{{badge}}

## Get your badge

1. [Search for your username](/) and open your page.
2. Press **Copy badge**.
3. Paste the line into your README and commit it.

The line you get is ordinary Markdown: an image that links to your page.

```markdown
[![Rankfile](https://rankfile.wanderpx.com/badge/COUNTRY/USERNAME.svg)](https://rankfile.wanderpx.com/dev/COUNTRY/USERNAME/)
```

`COUNTRY` is the name in the address of your country's page, such as `japan` or `united-states`. `USERNAME` is spelled exactly as on GitHub, capitals included.

## Put it on your profile

GitHub shows a README at the top of your profile when it sits in a public repository with the same name as your username. If you don't have one yet, [here is how to make it](/guides/github-profile-readme/).

## Questions

### Does it update by itself?

Yes. The rankings refresh once a month and the badge follows. GitHub keeps its own copy of README images for a while, so a change can take a day to show.

### What if I drop off the list?

The badge stays a badge. It says that you aren't ranked right now, instead of turning into a broken image.

### Can I use it outside GitHub?

Yes. It is an SVG image at a fixed address, so it works on any site:

```html
<a href="https://rankfile.wanderpx.com/dev/COUNTRY/USERNAME/">
  <img src="https://rankfile.wanderpx.com/badge/COUNTRY/USERNAME.svg" alt="My GitHub rank" height="24">
</a>
```

### I'm not on the list. Can I still get one?

Followers decide who is looked at first, not how high they rank. [You can add yourself](/guides/get-ranked/), whatever your follower count.
