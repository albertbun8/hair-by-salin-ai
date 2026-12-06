# Hair by Salin (agent-built)

Website for Hair by Salin, a luxury colour and blonding stylist in Kanata, Ontario.

This repo builds the site **with AI coding agents**. A twin repo, [hair-by-salin](https://github.com/albertbun8/hair-by-salin), builds the same site by hand. The goal is to show how to work with agents properly: the developer gives direction, sets clear rules, checks the result and merges.

Starting point: Salin's current Vagaro page, https://mysite.vagaro.com/hairbysalin/home. The goal is a complete site of our own that replaces it, with booking built in (our own booking system possibly at the very end), hosted on Vercel with a custom domain.

## How it works

- `AGENTS.md`: the rules any agent follows (workflow, stack, design, conventions, what it must never do)
- `CLAUDE.md`: Claude Code setup (subagents, hooks, permissions)
- `PLAN.md`: the roadmap. One step = one branch = one pull request
- `docs/design.md`: the design references (layout, palette) and the approved demo
- `docs/ai-log.md`: what the agents did on each step and where the human had to step in

Agents plan, implement, verify (lint, build, visual check at 3 screen sizes) and get an independent review before opening a PR. Only the developer merges.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Vercel, Formspree. Booking through Vagaro to start, our own system later.

## Status

Phase 0: setup. Next.js 16 scaffolded (step 2). Claude Code permissions and safety hooks in place (step 3). Subagents `nextjs-docs`, `code-reviewer` and `ui-checker` defined and tried (step 4). `/step` skill and AI log (step 5). CI on every PR and a protected `main` (step 6). Design approved on 2026-12-05 (demo: https://claude.ai/artifact/KysNDLfamntR4diGiatj31). See `PLAN.md`.
