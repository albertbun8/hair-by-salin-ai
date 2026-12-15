---
name: step
description: Run the AGENTS.md workflow for one PLAN.md step (read, plan, wait for the developer's go, branch, implement, verify, review, PR), or the after-merge routine with "done". Use when the developer types /step <N>, /step next or /step done.
argument-hint: "<N> | next | done"
disable-model-invocation: true
---

# /step

One PLAN.md step = one branch = one PR. The developer decides and merges; you plan, build, prove and document. Answer the developer in French; code, commits, PRs and docs stay in English.

Arguments: `$ARGUMENTS`

- a number `N`: run step N.
- `next`: run the first unticked step in `PLAN.md`. If it is a developer task (e.g. "Developer task" in PLAN.md) or needs content only Salin can give, say so and stop.
- `done`: run the after-merge routine (bottom of this file).

**`next` and `<N>` close the previous step first.** If you are still on the branch of the last step, check its PR with `gh pr view --json state,mergedAt,headRefName`:

- merged: run the after-merge routine (bottom of this file), tell the developer in one line what you recorded, then continue with section 1 for the requested step.
- still open: say so, give the PR link, and stop. The developer merges first.

## 1. Read

- `PLAN.md` (the step, and what comes right before and after it), `AGENTS.md`, `docs/design.md` for any UI step.
- Check that the earlier steps the step depends on are ticked. If not, say so and stop.
- `git fetch` then `git status -sb`: you must be on `main`, level with `origin/main`. The only local changes allowed are the uncommitted `PLAN.md` tick and `docs/ai-log.md` entry left by `/step done`; they travel to the new branch. Anything else dirty, or `main` behind: say so and stop.
- The files the step touches. For any Next.js API you are not sure about, ask the `nextjs-docs` agent instead of relying on memory.

## 2. Plan, then stop

Write a short plan in French: what changes, which files, how it will be verified, any new dependency and why. List the questions that belong to the developer: content only Salin can give, design choices, scope, dependencies. Do not guess real content: use the placeholder data and mark it `// TODO: placeholder`.

**Stop here and wait for the developer's go.** Do not create the branch or write code before it.

## 3. Branch and build

- `git switch -c <type>/<short-name>` (`feat`, `fix`, `chore`, `refactor`, `docs`, `test`).
- If `/step done` left the previous step's `PLAN.md` tick and `docs/ai-log.md` entry uncommitted, commit them first on the new branch: `docs: log step <M>, tick it in PLAN.md`.
- Keep the diff to the step. Mobile-first, palette classes, content in `src/data/`, server components by default (AGENTS.md conventions).
- Small typed commits (`feat: add site header`), no `Co-Authored-By`, no "generated with" line.
- If the step turns out bigger or different than planned, stop and tell the developer before going on.

## 4. Verify

- `npm run lint`, `npm run test`, `npm run build`, `npm run format:check`, and `npm run test:hooks` if `.claude/hooks/` changed.
- UI step: ask the `ui-checker` agent, with the paths to check and what the step changed. Look yourself at the screenshots it points to. Fix what holds up, then run it again.
- Record what was actually run and the result. A failure you cannot fix goes in the PR, never hidden.

## 5. Review

Ask the `code-reviewer` agent, giving it the step number and the paths, not your conclusions. Fix what holds up. Keep a list of findings fixed and findings rejected, with the reason for each rejection.

## 6. Docs current

Before the PR, update whatever the step made stale: `AGENTS.md`, `CLAUDE.md`, `PLAN.md` (rewording or splitting later steps if a decision changed them), `README.md` status, `docs/design.md`. Commit as `docs: ...`.

## 7. PR

Push the branch and open the PR with `gh pr create --body-file <file>`, filling the template from `AGENTS.md`:

- Step
- What changed (and why for any new dependency)
- How it was verified
- Review: fixed / rejected
- Questions for the developer

Write the body to a file in the scratchpad, not a heredoc. Never merge. Give the developer the PR link and a short summary in French, including anything they must decide.

**Changes after the PR is open** (the developer asks for more, or review feedback): before each push, run `gh pr view --json state,mergedAt` on the branch's PR. If it is merged or closed, stop: tell the developer, and the new commits go in a new PR. A push that prints `[new branch]` for a branch that already had a PR means the PR was merged and its branch deleted. Step 17 (PR #18): the carousel and sticky header were pushed after the merge and only reached `main` through PR #19. Update the PR description with `gh api -X PATCH repos/<owner>/<repo>/pulls/<n> -F body=@<file>` (`gh pr edit` fails on this repo with a Projects-classic error).

## After merge: `/step done`

Run this when the developer says the PR is merged. It prepares the log; it does not create a branch.

1. Confirm the merge: `gh pr view <n> --json state,mergedAt,headRefName`. If it is not merged, say so and stop.
2. `git switch main`, `git pull --ff-only`, then `git branch -d <headRefName>` (only a branch you created).
3. On `main`, **without committing**:
   - Tick the merged step in `PLAN.md`.
   - Add its entry to `docs/ai-log.md`, using the format in that file. Be factual and check claims against the PR body and commits: which agents ran, what they found, what the developer changed or decided, every finding fixed and rejected (with the reason), and one lesson.
   - If the lesson changes how agents should work, also edit `CLAUDE.md` or `AGENTS.md` and say so in the entry.
4. Tell the developer what you recorded. The next `/step <N>` commits these changes as the first commit of its branch, after the developer's go, so the entry is reviewed in the next PR.

Permissions: `git fetch`, `git pull --ff-only` and `git branch -d` are allowed in `.claude/settings.json`; the guard hook still blocks anything that would change `main` on the remote.
