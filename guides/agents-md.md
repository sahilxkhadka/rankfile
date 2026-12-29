---
title: AGENTS.md: tell coding agents how your project works
short: AGENTS.md in practice
description: What the file is for, which tools read it, how it goes together with CLAUDE.md, and a short example that is worth copying.
kind: ai
published: 2026-12-29
---
`AGENTS.md` is a file in the root of your repository that says what a new colleague would ask in the first hour: how to run it, how to test it, and what not to touch. Coding agents read it before they start. It's plain Markdown with no required sections.

[The format](https://agents.md) is looked after by the Agentic AI Foundation, part of the Linux Foundation. Codex, Cursor, Copilot's coding agent, Gemini CLI, Jules, Zed, Windsurf, Aider and others read it.

## And CLAUDE.md?

Claude Code has its own file, `CLAUDE.md`. Since version 2.1.277 it also [reads `AGENTS.md`](https://code.claude.com/docs/en/memory) when there is no `CLAUDE.md` in the folder or above it. If you have both, or teammates with older versions, let one point to the other. This is a whole `CLAUDE.md`:

```markdown
@AGENTS.md
```

## What to write

```markdown
# Project

A web shop. Next.js in `web/`, a Go API in `api/`.

## Commands

- Install: `pnpm install`
- One test file: `pnpm vitest run path/to/file.test.ts`
- Everything CI runs: `pnpm check`

## Rules

- Prices are integers in cents. Never use floats for money.
- `api/gen/` is generated. Change `api/schema.yaml` and run `make gen`.
- Ask before adding a dependency.
```

Each line there saves a mistake that the code alone doesn't prevent. That's the test for keeping a line.

## What to leave out

- What the linter already enforces.
- Descriptions of folders the agent can read itself.
- Advice such as "write clean code".
- Anything that changes weekly. A wrong instruction is worse than none.

Anthropic's advice is to stay under 200 lines, because longer files are followed less well. In a repository with several packages, put a second file in the package it is about. The closest one wins.

## Does it help?

There's little independent research. Vercel [tested it on its own framework](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals) and found that a short index to the documentation in `AGENTS.md` took agents from 53% to 100% of its tasks. It's one company's test of new features that the models hadn't seen in training, so expect less. The commands and the "don't touch this" lines are the part we'd write first. This site's own repository has one.
