---
title: How many top GitHub developers commit with Claude?
short: Who commits with AI
description: We checked the public commits of the highest-ranked developers on GitHub for Claude's co-author line. Most have it, few lean on it.
kind: ai
published: 2026-12-29
---
Of the world's top 1,000 GitHub developers, we have checked {{claudeChecked}} so far. **{{claudeWith}} of them, {{claudeWithShare}}, made at least one public commit in the past year that names Claude as co-author.** For the middle one of those, it is {{claudeMedian}} of their commits.

So the habit is common and the dependence is not.

## How much of their work it is

{{claudeSplit}}

## The higher the rank, the more common it is

The share of checked developers with at least one such commit, by their place in the world:

{{claudeBands}}

This doesn't show that AI moves anyone up. Commits with Claude [never count for the score](/how/#claude), and people who commit every day simply have more chances to try any tool.

## By main language

{{claudeLanguages}}

## How we count

Claude Code signs the commits it helps write with a line that starts `Co-Authored-By: Claude`. We search GitHub for each person's public commits from the past year that carry it, and divide by all their public commits in the same search.

What this misses matters:

- **Other tools.** Copilot, Cursor and Codex mark commits in their own ways or not at all. This is about one tool, not AI as a whole.
- **Lines that were removed.** [Turning the line off](/guides/co-authored-by/) takes one setting, so the real share is higher.
- **Private work and pasted code.** Neither can be seen.
- **Who was checked.** GitHub's search is slow, so we start at the top of each country and work down. The numbers for lower ranks lean towards each country's best.

[See who does](/rankings/?by=claude), or look at [the graph on the front page](/).
