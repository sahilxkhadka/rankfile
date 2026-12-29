---
title: Why your commits don't show on your GitHub contribution graph
short: Missing contributions
description: The four usual reasons a commit doesn't count, how to check which one it is, and how to fix it, including commits you already made.
kind: profile
published: 2026-12-29
---
Most of the time it is the email address. A commit counts only when its author email belongs to your GitHub account. The other common reasons are the branch, a fork, and time.

## 1. The email doesn't match

See which address your last commit has:

```bash
git log -1 --format='%ae'
```

For a commit that is already on GitHub, add `.patch` to its address and read the `From:` line.

If that address isn't on [your email settings](https://github.com/settings/emails), add it there. Commits you made with it before then count too, so there is no need to rewrite history. An address like `you@laptop.local` can't be added, because you can't confirm it.

Then set the right address for the future:

```bash
git config --global user.email "you@example.com"
```

If you keep your email private, use the `noreply` address shown on the same settings page.

## 2. The commit isn't on the default branch

Only commits on the default branch count, or on `gh-pages`. Work on a feature branch appears once it is merged.

## 3. It's in a fork

Commits in a fork don't count until they are merged into the original repository.

## 4. It's too soon

New contributions can take up to 24 hours to show.

## Private repositories

Work in private repositories shows only if you choose to show it, and then only as a number of contributions per day. [Here is how to turn it on](/guides/private-contributions/).

## A commit shows on the wrong day

GitHub goes by the author date and the time zone stored in the commit, not by when you pushed. A commit made on Monday and pushed on Thursday lands on Monday. A laptop with the wrong time zone can move an evening's work to another day, and [that can end a streak](/guides/github-streaks/).

## Everything that counts

- Creating a repository, or forking one
- Commits that pass the checks above
- Opening an issue, a pull request or a discussion in a repository that isn't a fork
- Reviewing a pull request
- Answering a discussion

GitHub's own page on this has [the full conditions](https://docs.github.com/en/account-and-profile/reference/profile-contributions-reference).
