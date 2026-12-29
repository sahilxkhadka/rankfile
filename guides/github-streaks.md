---
title: How GitHub streaks work, and why yours broke
short: GitHub streaks
description: GitHub no longer shows a streak counter, but its calendar still decides one. What keeps a streak going, and how time zones end it.
kind: profile
published: 2026-12-29
---
A streak is the number of days in a row with at least one contribution. GitHub used to print it on every profile and took it off in 2016. The calendar is still there, so tools like this one count from that.

## What keeps it going

Any contribution does: a commit on a default branch, an issue, a pull request, a review. One is enough. A day that is still going on doesn't end a streak, so on Rankfile an empty today is ignored until it is over.

## Why it broke although you worked

- **Time zones.** A commit counts on the date in its own time zone. If you commit at 23:30 on a server set to UTC, the day may already be tomorrow or still be yesterday for you. Check with `git log -1 --format='%ad'`.
- **It wasn't on the default branch yet.** The commit counts once it's merged, on the day you wrote it, so the gap closes later.
- **The email didn't match.** [That commit doesn't count at all](/guides/missing-contributions/).
- **It was private.** Private work counts only if you [show private contributions](/guides/private-contributions/).

## How long are streaks, really?

Shorter than you'd think, even among very active people. These are the longest streaks in the past year, for the middle person of each group:

{{streaks}}

## Should you care?

Not much. A streak rewards the smallest possible commit on a day off. That is why the score here counts active days in the year and stops at 260, about every working day. You can take every weekend off and lose nothing. [Most top developers do slow down at weekends](/guides/weekend-coding/).
