---
title: Co-authored-by: credit people and AI tools on a commit
short: The Co-authored-by line
description: The exact format, how to make it count for a colleague, what Claude Code, Codex and Copilot add by themselves, and how to turn it off.
kind: ai
published: 2026-12-29
---
A commit has one author. To name more, end the message with an empty line and then one line for each person:

```text
Fix the login redirect

Co-authored-by: Ada Lovelace <ada@example.com>
Co-authored-by: Alan Turing <alan@example.com>
```

GitHub then shows every face on the commit. It counts as a contribution for each of them if the address is one on their GitHub account. For someone who keeps theirs private, use their `noreply` address. ([GitHub's documentation](https://docs.github.com/en/pull-requests/how-tos/commit-changes/creating-a-commit-with-multiple-authors))

From the command line:

```bash
git commit -m "Fix the login redirect" --trailer "Co-authored-by: Ada Lovelace <ada@example.com>"
```

## What AI tools add

| Tool | What it does by default | The setting |
| --- | --- | --- |
| Claude Code | Adds `Co-Authored-By:` with the model's name and `noreply@anthropic.com` | `attribution` in `settings.json` |
| Codex | Adds `Co-authored-by: Codex <noreply@openai.com>` | `commit_attribution` in `config.toml` |
| Copilot's coding agent | Copilot is the author, and [you are the co-author](https://github.blog/changelog/2026-03-20-trace-any-copilot-coding-agent-commit-to-its-session-logs) | None that we know of |
| VS Code | Nothing | `git.addAICoAuthor` |

VS Code's default was different for a while in spring 2026: it [credited Copilot on commits people had written themselves](https://itsfoss.com/news/vs-code-credits-copilot-for-human-work/), and Microsoft took that back. These settings change often, so check yours by making a commit and reading it.

## Turn it off, or change it

For Claude Code, in `~/.claude/settings.json`:

```json
{
  "attribution": { "commit": "", "pr": "" }
}
```

For Codex, in `~/.codex/config.toml`:

```toml
commit_attribution = ""
```

## Should you?

It's your commit and your choice, unless your team or the project has a rule. Some projects want to know, and some companies need to.

Reasons to keep it: a reviewer knows what to look at more closely, and in a year `git log --grep "Co-authored-by: Claude" -i` tells you how the work was done. Reasons to drop it: you reviewed every line and stand behind it, or you use the tool the way you use autocomplete.

{{claudeWithShare}} of the top developers we checked [have the line on at least one public commit](/guides/ai-coding-top-developers/).
