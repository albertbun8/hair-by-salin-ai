@AGENTS.md
@PLAN.md

# Claude Code setup

`AGENTS.md` holds the shared rules (workflow, stack, design, conventions, content). This file only adds what is specific to Claude Code.
The developer usually writes in French: answer in French; code, commits, PRs and docs stay in English.

## Principles: using agents well

- **The human stays the gate.** Agents propose and build; the developer decides and merges. When a choice belongs to the developer (content, design direction, a new dependency, scope), ask instead of guessing.
- **Plan, then build, then prove it.** No code before a short plan. Nothing is "done" until lint, build and (for UI) a visual check have actually run. Report results honestly, including failures.
- **Small context, small diffs.** One PLAN.md step per session or PR. Read the files you need, not the whole repo.
- **Spawn subagents for independent work, not by reflex.** A subagent is worth it for a fresh, unanchored review, a UI check that would flood the main context with screenshots, or a docs lookup. Do a handful of tool calls yourself.
- **Give a reviewer the diff, not your conclusions.** An agent told "I think this is fine" tends to agree.
- **Docs never go stale.** After any decision or change, update `AGENTS.md`, `CLAUDE.md`, `PLAN.md`, `README.md` and `docs/design.md` where they are affected, before calling the work done.
- **Learn from corrections.** When the developer corrects the workflow, update this file or `AGENTS.md` in a `docs:` commit so the next session starts right.

## Agent roster (`.claude/agents/`, built in PLAN.md phase 0)

| Agent           | Job                                                                                                                                                                                                                                  | Tools                                           | Model         | When                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- | ------------- | ------------------------------------------ |
| main session    | Orchestrates and implements the step                                                                                                                                                                                                 | all                                             | session model | always                                     |
| `nextjs-docs`   | Answers "how does X work in this Next.js version" from `node_modules/next/dist/docs/`, with the doc paths as sources                                                                                                                 | Read, Bash (read-only commands)                 | sonnet        | before using an API you are not sure about |
| `code-reviewer` | Reviews `git diff main...HEAD`: bugs, the step's scope, `AGENTS.md` rules, accessibility, invented content, tooling, new dependencies, stale docs. Findings carry a priority (blocking / should fix / nit)                           | Read, Bash (read-only + lint/build/format/test) | inherit       | every branch, before opening the PR        |
| `ui-checker`    | Runs `npm run screenshots` (Playwright: 360 / 768 / 1280, light and dark, plus automatic checks for overflow, tap targets, alt, contrast, focus, console and HTTP errors), looks at the images, reports issues with screenshot paths | Bash, Read                                      | sonnet        | every UI step                              |

The main session decides what to act on from their reports and records rejected findings in the PR.

Notes from trying the agents (step 4):

- Claude Code loads agents from `.claude/agents/` at session start. A new or changed agent is only callable by name in the next session.
- The Grep and Glob tools are not available in this setup: give agents `Read, Bash` and say in the prompt which Bash commands they may use.
- Give an agent the step and the paths, not your conclusions. Ask a first-time agent for "feedback on the instructions" and fold it into its file.

## Skills and hooks (built in phase 0)

- **`/step` skill** (`.claude/skills/step/SKILL.md`):
  - `/step <N>` or `/step next` runs the `AGENTS.md` workflow for a PLAN.md step: read, plan, **stop for the developer's go**, branch, implement, verify (`ui-checker` for UI), review (`code-reviewer`), docs, PR.
  - After a merge, `/step next` (or `/step <N>`) runs the after-merge routine itself before planning; if the last PR is still open, it stops.
  - `/step done` is the after-merge routine: confirm the PR is merged, sync `main`, delete the merged branch, then tick the step in `PLAN.md` and write its `docs/ai-log.md` entry without committing. The next `/step <N>` commits them first on its branch, after the developer's go.
  - Only the developer starts it (`disable-model-invocation: true`). `git fetch`, `git pull --ff-only` and `git branch -d` are pre-allowed (developer's OK, step 6).
- **Hooks in `.claude/settings.json`** (scripts in `.claude/hooks/`, plain Node, no dependencies):
  - after each Edit/Write: `format.mjs` runs Prettier on the edited file (skips files outside the repo, ignored files and unknown types; never fails the edit)
  - before Bash: `guard-bash.mjs` denies, with a reason:
    - a push to `main`: named, `HEAD:main`, `--all`/`--mirror`, or a push of the current branch (bare, `HEAD`, `@`, computed refspec) while on `main`
    - any force push (`--force`, `-f`, `--force-with-lease`, `+refspec`)
    - `git merge` while on `main`; `gh pr merge` (also `gh api .../pulls/N/merge`)
    - `git reset --hard` on `main` or on a branch that has been pushed (has an upstream or a remote branch of the same name)
    - reading or writing `.env*` files through the shell (`.env.example` is allowed)
    - it follows `git switch`/`git checkout` earlier in the same command, skips heredoc bodies, looks through `bash -c`, `timeout`, `nice`, `xargs`
  - the guard is a guard rail for agents, not a security boundary. Known gaps: `git pull <branch>` while on `main` (a push would still be blocked), deleting remote branches, `cd` into another repo. Branch protection on GitHub (active since step 6: PR required, `ci` green, no force push or deletion, admins included) is the real backstop.
  - tests: `npm run test:hooks`. Add a case there whenever the guard changes.
  - Claude Code reads hooks at session start; after changing them, open `/hooks` once or restart the session.
- **Permissions:** allow lint, build, dev, format, `test` (developer, 2026-12-15), `test:hooks`, `screenshots`, `db:generate` and `npx drizzle-kit generate` (offline, no database access; developer, 2026-12-14; `db:migrate` still asks), Prettier, `git status/diff/log/switch/add/commit/push` (feature branches), `git fetch`, `git pull --ff-only`, `git branch -d` and `gh pr create/view`. Deny reading `.env*`, `gh pr merge` and force-push. Personal overrides go in `.claude/settings.local.json` (gitignored).

## AI log

After each merged PR, `/step done` adds an entry to `docs/ai-log.md` (the developer reviews it in the next PR):

```
## Step N: <title> (PR #x, YYYY-MM-DD)
- Agents used: ...
- What the developer changed or rejected: ...
- Review findings fixed / rejected: ...
- Lesson for next time (and whether CLAUDE.md / AGENTS.md was updated): ...
```

This log is the demonstration: it shows where agents helped, where the developer had to step in, and how the setup improved.
