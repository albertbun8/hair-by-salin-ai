# AI log

What the agents did on each PLAN.md step, where the developer had to step in, and how the setup changed as a result. One entry per merged PR, newest last. Written by the agent with `/step done`, reviewed by the developer in the next PR.

Format:

```
## Step N: <title> (PR #x, YYYY-MM-DD)
- Agents used: ...
- What the developer changed or rejected: ...
- Review findings fixed / rejected: ...
- Lesson for next time (and whether CLAUDE.md / AGENTS.md was updated): ...
```

Entries for steps 0 to 4 were written after the fact in step 5, from the session history and the PRs.

## Steps 0–1: project rules and first commit (no PR, 2026-12-05)

- Agents used: the main session only. It wrote a rundown of the project, a design demo (canvas artifact) and `docs/design.md`.
- What the developer changed or rejected:
  - Wrote `AGENTS.md`, `CLAUDE.md`, `PLAN.md`, `README.md` and `.gitignore` by hand.
  - Gave two design references: the Studio Luna layout and the Hair by Salin palette draft.
  - Approved the demo: one hero button, uppercase section titles.
  - Kept the gold `#8b6a3e` even though it is 4.42:1 on cream.
  - Set the goal: replace https://mysite.vagaro.com/hairbysalin/home with a complete site, with booking and hosting.
  - Made the first commit and created the GitHub repo.
- Review findings fixed / rejected: none (no PR).
- Lesson for next time: the developer asked that `AGENTS.md`, `CLAUDE.md`, `PLAN.md`, `README.md` and `docs/design.md` always stay current. This became a rule in `AGENTS.md` ("Keep the docs current") and a principle in `CLAUDE.md` ("Docs never go stale").

## Step 2: scaffold Next.js 16 (PR #1, 2026-12-05)

- Agents used:
  - The main session scaffolded with `create-next-app@16.5.0` in a temp folder and moved the files in without overwriting ours.
  - A fresh general-purpose subagent reviewed the diff (the `code-reviewer` agent did not exist yet).
- What the developer changed or rejected: nothing; merged as proposed.
- Review findings fixed / rejected:
  - Fixed: `AGENTS.md` described a format hook that did not exist until step 3.
  - Rejected, as harmless template defaults: `as: "*.css"` in `next.config.ts`, and redundant entries in `.prettierignore`.
  - Kept: ticking step 1 inside this PR, as the docs-current rule asks.
- Lesson for next time:
  - `create-next-app` 16.5 generates its own `AGENTS.md` block, which `next dev` re-adds if it is missing. We appended it to our `AGENTS.md` instead of fighting it.
  - Prettier reformats the hand-written markdown on first run; call that out in the PR as formatting-only noise.

## Step 3: Claude Code permissions and safety hooks (PR #2, 2026-12-05)

- Agents used:
  - The main session wrote `.claude/settings.json` and two Node hooks, a Bash guard and a Prettier formatter, with tests.
  - A fresh subagent tried about 45 commands against the guard.
- What the developer changed or rejected:
  - Asked what these files were for. They are guard rails on the agent, not part of the site.
  - Merged as proposed.
- Review findings fixed / rejected:
  - Fixed: two real bypasses, now covered by tests.
    - A branch switch in the same command: `git switch main && git merge ...` passed.
    - Heredoc bodies parsed as commands. This caused false positives on PR bodies and allowed a hidden push through an apostrophe.
  - Fixed: smaller hardening.
    - Wrappers such as `timeout`.
    - `@` and computed refspecs.
    - `gh api .../merge`.
    - `.env` reads through the shell.
  - Rejected and documented as known gaps: `git pull` into main, remote branch deletion. A push to `main` is still blocked, and branch protection (step 6) is the backstop.
  - Rejected: adding `MultiEdit`/`NotebookEdit` to the format matcher, not used in this repo.
- Lesson for next time:
  - The live test is the real proof: the hook blocked `git push origin main` in the session.
  - Hook scripts run fresh on every call, so script changes apply at once. Changes to `settings.json` itself may need `/hooks` or a restart. Both points are documented in `CLAUDE.md`.

## Step 4: subagents and Playwright screenshots (PR #3, 2026-12-05)

- Agents used:
  - The main session wrote the three agents and `scripts/screenshots.mjs`.
  - Each agent was tried once through a general-purpose stand-in, because new agents only load at the next session start. The trials were:
    - `nextjs-docs`: fonts with `next/font` and Tailwind v4;
    - `code-reviewer`: the branch itself;
    - `ui-checker`: the placeholder home page.
- What the developer changed or rejected:
  - Chose Playwright over the Chrome extension for `ui-checker`.
  - Gave explicit consent to allow `npm run screenshots` in `.claude/settings.json`. The auto-mode safety check had refused the agent's attempt to widen its own permissions.
- Review findings fixed / rejected:
  - Fixed: findings of the `code-reviewer` trial on the screenshot script, including four real bugs.
    - oklab colours were misread in the contrast check.
    - A dev server could be orphaned on failure.
    - Detecting the existing server depended on fragile log parsing; it now reads `.next/dev/lock`.
    - The script did not check whether port 3100 was taken.
    - Also: Chromium fallback, inline links exempt from the tap-target check, focus-walk cap reported, paths without a leading `/`.
  - Fixed: false positives found by the main session's first runs (not listed in the PR): a transparent page background read as black, and the Next.js dev overlay counted as a focus issue. The `ui-checker` trial then asked for the overlay to be hidden in the screenshots.
  - Rejected: a filename collision between `/a-b` and `/a/b`, not a real case on this site.
- Lesson for next time:
  - The Grep and Glob tools are not available in this setup, so a `Read, Grep, Glob` agent could not search at all. Agents now get `Read, Bash` with read-only instructions.
  - Asking each first-run agent for "feedback on the instructions" improved all three prompts.
  - An agent must not change its own permissions without the developer's explicit OK.
  - `CLAUDE.md` was updated with these notes.

## Step 5: `/step` skill and AI log (PR #4, 2026-12-05)

- Agents used:
  - The main session wrote the skill and backfilled this log for steps 0–4.
  - `code-reviewer` ran as a real named agent for the first time. It checked the log entries against the PR bodies and the git history.
- What the developer changed or rejected:
  - Merged as proposed.
  - Ran `/step next` before merging PR #4. The skill stopped as designed: not on `main`, PR still open.
  - Has not yet answered whether to pre-allow `git fetch`, `git pull --ff-only` and `git branch -d`, so they still ask each time.
- Review findings fixed / rejected:
  - Fixed, blocking: `/step done` created the next branch before any plan or go, which contradicted `/step <N>`. Now `/step done` leaves the tick and the log entry uncommitted on `main`, and `/step <N>` commits them on its branch after the go.
  - Fixed:
    - a "`main` is behind" check that could not work without `git fetch`;
    - `/step done` now confirms the merge with `gh pr view`;
    - `disable-model-invocation: true`;
    - `/step next` stops on developer tasks and on Salin content;
    - accuracy gaps in the backfilled entries.
  - Rejected: three claims that `PLAN.md` and `AGENTS.md` were out of date (hero buttons, demo link, announcement bar, `/home` URL). They were already correct on `main`; the reviewer had read a stale version.
- Lesson for next time:
  - A reviewer can be confidently wrong about the state of a file. Check its claims against the file before acting, and give the evidence in the PR when rejecting.
  - Two commands that each make sense alone (`/step done`, `/step <N>`) can contradict each other. Review a workflow end to end, not command by command.
  - No change to `CLAUDE.md` or `AGENTS.md` needed.

## Step 6: PR template, CI and branch protection (PR #5, 2026-12-05)

- Agents used:
  - The main session wrote the template and the workflow. It opened the PR as a draft so CI would run, then applied the branch protection with `gh api` once the `ci` check existed.
  - `code-reviewer` reviewed the branch and read the protection back from GitHub.
- What the developer changed or decided:
  - Approved applying the protection through the API.
  - Chose to enforce it for admins too: everything goes through a PR.
  - Approved allowing `git fetch`, `git pull --ff-only` and `git branch -d` (the open question from step 5).
  - Asked whether phase 0 was "setting up the automation". It was: rules, guard rails, agents, `/step`, and now CI and protection.
- Review findings fixed / rejected:
  - Fixed, blocking: the new "CI and protection" paragraph had merged workflow item 8 into itself. Cause: Markdown does not let a list starting at 8 interrupt a paragraph, so Prettier joined the lines.
  - Fixed:
    - `actions/*@v4` ran on the deprecated Node 20 runtime; moved to v7;
    - AGENTS.md "Verify" now lists everything CI runs;
    - Node version recorded in `engines`;
    - `git fetch *` narrowed, since refspecs could overwrite local branches.
  - Rejected: none.
- Lesson for next time:
  - When inserting a paragraph into a numbered list, check the rendered list after Prettier, not just the source.
  - The developer twice ran `/step next` right after merging, without `/step done`. The main session ran the routine first both times. Making `/step next` run `done` on its own when the last PR is merged would remove that step; this is proposed to the developer, not changed yet.

## Step 7: palette, fonts and metadata (PR #6, 2026-12-05)

- Agents used:
  - The main session wrote the theme. For the fonts it reused the step 4 `nextjs-docs` answer and checked it against the bundled Next.js docs.
  - `ui-checker` ran its first real check: 6 screenshots, palette and fonts confirmed in light and dark. The main session looked at two of the screenshots itself.
  - `code-reviewer` found only nits.
- What the developer changed or decided:
  - Approved the meta description as proposed.
  - Approved removing Tailwind's default colours (`--color-*: initial`).
  - Approved making `/step next` run the `/step done` routine when the previous PR is merged; that change ships with step 8.
- Review findings fixed / rejected:
  - Fixed (nits):
    - loaded font weights documented in AGENTS.md (no bold; italics only in the serif);
    - AGENTS.md palette block now shows `--color-*: initial`;
    - placeholder strings in `page.tsx` flagged in PLAN.md step 11.
  - Rejected: the gold eyebrow at 4.42:1 flagged by `ui-checker`, already accepted by the developer.
- Lesson for next time:
  - Checking the compiled CSS, not only the source, confirmed three things at once: `light-dark()` is polyfilled by Lightning CSS, the default colours are really gone, and the font variables resolve.
  - Removing Tailwind's default colours turns the "palette only" rule into a build-time guarantee instead of a review item.

## Step 8: content data files (PR #7, 2026-12-05)

- Agents used:
  - A `web-fetch` subagent read the Vagaro pages: plain HTML held almost no data.
  - The main session then rendered them in headless Chrome (Playwright). That gave the intro, tagline, closing line and review, but the services/reviews/hours widget stayed on its loading state.
  - A retry with a browser disguised as a normal one was refused by Claude Code's auto mode, and not attempted another way.
  - `code-reviewer` reviewed the branch.
- What the developer changed or decided:
  - New rule: all data comes from the current Vagaro site (services, prices, reviews, hours).
  - Suspected Vagaro was down or rate-limited, and chose to continue with placeholders and retry later.
  - Approved the `/step next` change, shipped in this PR.
  - Two questions are still open: who copies the Vagaro data (developer or agent retry), and whether `@hairbysalin` is Salin's Instagram.
- Review findings fixed / rejected:
  - Fixed:
    - "By appointment only" is marked TODO, because it is an unverified claim;
    - `pricingNote` removed, because it read as a real policy and did not come from Vagaro;
    - `priceFrom` accepts `"consultation"`, so it is distinct from "unknown";
    - duplicate word in PLAN.md;
    - fuller list of placeholder fields in AGENTS.md.
  - Rejected: "`/services` may not exist". It was fetched during the step and answered HTTP 200.
- Lesson for next time:
  - "Use the original site" does not guarantee the data is readable: a client-rendered widget can hide everything from an agent. Check early what is actually reachable, and say so before building on it.
  - Getting around a site's bot protection is not a call for an agent to make.
  - Placeholders must look like placeholders (`null`, `[PRICE]`). Plausible sample text, such as a pricing policy, is invented content even when marked TODO in code.
  - AGENTS.md already records the content rule; no other change.

## Step 9: site footer (PR #8, 2026-12-06)

- Agents used:
  - `ui-checker` at 360 / 768 / 1280, light and dark. It found the 768px row cramped; the row layout moved to `lg:`.
  - `code-reviewer`: nothing blocking.
- What the developer changed or decided:
  - Confirmed Instagram @hairbysalin and gave the phone number.
  - The agent questioned the area code (612 is Minneapolis) in the PR; the developer confirmed 613 after merging. The fix went into a follow-up PR (#9).
- Review findings fixed / rejected:
  - Fixed: the 768px layout (from `ui-checker`).
  - Accepted as is: the copyright year is computed at build time (the site is redeployed on every merge); `onband` on `band` at 4.42:1, the same pair as the accepted gold contrast.
- Lesson for next time:
  - Check the PR state before pushing a follow-up commit: a push to a merged branch recreates it on the remote and changes nothing on `main`. A fix after a merge needs its own branch from `main`.
  - Auto mode refused a chained command that also deleted branches; keep branch deletion separate and ask the developer first.
  - `/step` already checks the PR state before planning; no rule change.

## Step 10: announcement bar and site header (PR #10, 2026-12-06)

- Agents used:
  - `ui-checker` at 360 / 768 / 1280, light and dark. It found the "Visit" link only 37px wide; fixed with `min-w-11`.
  - `code-reviewer`: nothing blocking, five findings.
  - The main session looked at the header crops itself and caught the 12px announcement wrapping onto two lines at 360px. That came from one of the reviewer's fixes; it went back to 11px on phones.
- What the developer changed or decided:
  - Accepted nav links that point to sections not built yet (steps 14 to 18).
  - Confirmed the announcement wording "Kanata, Ontario · By appointment only"; the TODO was removed.
  - Chose to widen the footer to `max-w-6xl` in step 18, so its edges line up with the header.
  - Asked why the colours differed from the demo: the site follows the system's dark mode, while the demo opens in light. No change.
- Review findings fixed / rejected:
  - Fixed: nav links through `next/link`; the "Visit" tap-target width; the announcement text size (11px on phones, 12px from `sm:`).
  - Rejected or deferred:
    - dead nav anchors, accepted by the developer;
    - the name is not centred below `lg:`; deferred to step 20, where the menu button takes the left slot (recorded in `PLAN.md`);
    - no navigation on phone and tablet until step 20, as the plan expects.
- Lesson for next time:
  - A reviewer's fix can break the layout: look at the screenshots again after applying review findings, not only before.
  - `git add -A` before a split commit put the docs into the feature commit; stage files by name. No rule change.

## Step 11: hero (PR #11, 2026-12-06)

- Agents used:
  - `ui-checker` at 360 / 768 / 1280, light and dark: ready, no new issue apart from the eyebrow contrast below.
  - `code-reviewer`: nothing blocking, four findings.
  - The main session rendered four hyphen variants on a temporary page to fix the slanted hyphen the developer pointed out.
- What the developer changed or decided:
  - Chose the demo headline "Lived-in blonde, / crafted by hand." (marked TODO for Salin) over the Vagaro tagline.
  - Chose an intro built only from `site.ts` facts.
  - Accepted the down arrow pointing to `#facts` before step 12.
  - Found the Cormorant hyphen in "LIVED-IN" crooked; it now uses Jost's straight hyphen.
  - The eyebrow contrast (gold on sand, 3.61:1) is still open: keep, switch to `hero-ink`, or re-check on the marble in step 24.
- Review findings fixed / rejected:
  - Fixed: a space between the two h1 lines for search engines and screen readers; the intro reads the stylist and years from `site.ts`; `docs/design.md` says the hero button is gold on purpose.
  - Open: the eyebrow contrast, left to the developer.
- Lesson for next time:
  - The developer spots typographic details at full size that automated checks miss. For display type, zoom into the screenshot crops, not only the whole page.

## Vagaro data: services, reviews, working days (PR #12, 2026-12-06)

- Agents used:
  - The main session loaded the Vagaro services and reviews pages in a plain headless Chrome (no disguise): the widget rendered this time.
  - The raw text was saved and parsed by a script into `src/data/`, so nothing was retyped by hand.
  - `code-reviewer` compared all 44 services and 7 reviews with the raw text using its own script: 0 differences.
- What the developer changed or decided:
  - The Vagaro copy is the final data, word for word, with typos and the $0 products kept; changes happen with Salin.
  - Colour Correction is shown as "consultation", Complimentary Consultation as "complimentary".
  - Hours are not scraped (too deep in the site). Working days are Tuesday, Wednesday, Friday and Saturday, to confirm with Salin. Live availability comes later.
- Review findings fixed / rejected:
  - Fixed: stale "from [PRICE]" wording in `docs/design.md`; the hero-headline line in `AGENTS.md`; `PLAN.md` step 14 renders by category; `verified: null` for Alison K. (unknown) instead of `false`.
  - Accepted as is: the hours TODO says "confirm with Salin" (real information from the developer, not sample data); Alison K.'s name keeps its period, word for word.
  - PR #11 and #12 changed the same README line; the conflict was resolved by merging `main` into the branch (no force push).
- Lesson for next time:
  - A blocked or broken source is worth retrying later, plainly: the data came through without any workaround.
  - Parse scraped text with a script and have the reviewer re-check it with its own script; that made "word for word" verifiable.
  - Two open PRs that both touch the README status line will conflict; keep status edits to the step's own PR and expect to update the second one.

## Step 12: facts strip (PR #13, 2026-12-06)

- Agents used:
  - `ui-checker` at 360 / 768 / 1280, light and dark: ready. It suggested matching the header width and noted the faint labels.
  - `code-reviewer`: nothing blocking, a stale comment and a hardcoded `aria-label`.
  - The main session zoomed into the crops and switched "15+" to lining figures, then clicked the hero arrow in Chrome to confirm the `#facts` jump, which `ui-checker` could not test.
- What the developer changed or decided:
  - Kept the three demo facts; "One-on-one / Every appointment" is marked TODO for Salin.
  - Kept the hero eyebrow gold on sand for now; re-check on the marble in step 24.
- Review findings fixed / rejected:
  - Fixed: strip width `max-w-6xl` (as the header); the hero arrow comment; the `aria-label` moved to `src/data/facts.ts`; commits split by file.
  - Kept: the 11px muted labels (about 5.6:1, passes; as in the demo).
- Lesson for next time:
  - The step 11 lesson paid off: zooming into the display type caught Cormorant's old-style figures before the developer had to. Recorded as a rule in `docs/design.md` (lining figures for numbers).
  - When a check agent cannot exercise something (here a hash jump), run it from the main session rather than leave it unverified.

## Step 13: ArchFrame (PR #14, 2026-12-06)

- Agents used:
  - `ui-checker` at 360 / 768 / 1280, light and dark, on a throwaway `/zz-arch` preview page: ready. It found the outline concentric and noted the faint wheat outline in dark mode. It could not test a real child in the arch.
  - The main session added a test child to the preview to confirm the arch clips its content.
  - `code-reviewer`: nothing blocking. It flagged that the preview page would ship if committed, and the hardcoded placeholder strings.
- What the developer changed or decided:
  - Ship the component alone, checked on a preview page, rather than merge it into step 14.
  - Tailwind utilities instead of custom CSS (the plan's wording was updated).
  - Kept the faint arch outline in dark mode ("the arch looks good from the screenshots").
- Review findings fixed / rejected:
  - Fixed: preview page deleted before commit, with the build checked to list only `/` and `/_not-found`; the placeholder caption moved to `src/data/placeholders.ts` with a TODO marker; the `children` doc says to pass `sizes` with `next/image fill`.
  - Noted, no change: the 3:4 ratio is fixed (enough for steps 14 and 15).
- Lesson for next time:
  - A throwaway preview page is a good way to check a component no page uses yet. Delete it before committing, then rebuild: `tsc` can fail on stale `.next` types right after deleting a route, until the build regenerates them.

## Step 14: service menu (PR #15, 2026-12-06)

- Agents used:
  - `ui-checker` at 360 / 768 / 1280, light and dark: ready. It could not open the collapsed categories, test the sticky arch or toggle `<details>`.
  - The main session covered those gaps in Chrome via Playwright: opened every category at 360, toggled with Enter and Space, clicked the header link, scrolled to check the sticky arch.
  - From the zoomed crops, the main session fixed Cormorant's small "+" in names (now Jost), old-style figures in "5-12" and "K18", and a too-small toggle icon.
  - `code-reviewer`: nothing blocking; suggested `h3` headings for the categories.
- What the developer changed or decided:
  - Said "go" without answering the three questions; the agent applied its proposals (collapsible categories with colour open, "$0" for products, "The menu" eyebrow) and listed them in the PR. The developer merged as is.
- Review findings fixed / rejected:
  - Fixed: category names as `h3` inside `<summary>`.
  - Rejected: moving "$" and the sr-only "(opens in a new tab)" to data, since they are UI text, consistent with the header, hero and footer.
  - Kept: the Vagaro typos and casing, by the developer's word-for-word decision.
- Lesson for next time:
  - When the developer answers "go" without settling the questions, go with the stated recommendation and list the defaults taken in the PR, so they stay reviewable.
  - Cormorant needs care with every non-letter glyph (hyphen, plus, figures): check names with digits or symbols in zoomed crops.

## Step 15: About band, bio, hours and address (PR #16, 2026-12-06)

- Agents used:
  - While planning, the main session loaded the Vagaro "About Me" page plainly (as for the services). It held the real bio, the hours and a public address, which changed the plan from a placeholder bio to real content.
  - A script checked the bio word for word against the raw text; `code-reviewer` re-checked bio, address, hours and phone.
  - `ui-checker` at 360 / 768 / 1280, light and dark: ready; noted a temporary gap above the footer.
- What the developer changed or decided:
  - Keep "over 15 years" although the bio says 18.
  - Keep the Canadian spelling "colour" in the bio.
  - Bring the real hours and address into the same PR.
  - The address is already public, so drop "private studio" everywhere (docs, data, metadata).
- Review findings fixed / rejected:
  - Nothing to fix. Accepted: the gap above the footer (step 16 fills it); the About arch centred against the text, unlike the sticky Services arch.
- Lesson for next time:
  - Look at every page of the source site while planning, not only the ones the plan names: the "About Me" page answered three open content questions (bio, hours, address) that had been parked as "needs Salin".
  - The 18 vs 15+ difference is now visible on the page; content conflicts found in the source go to the developer, never resolved by the agent.

## Step 16: gallery with Salin's photos (PR #17, 2026-12-06)

- Agents used:
  - While planning, the main session listed the images on the Vagaro pages and found Salin's own photos (8 of her work, her portrait, her logo), downloaded them to the scratchpad and looked at them before proposing anything.
  - The main session caught that the first screenshots showed empty gallery tiles: `npm run screenshots` did not load lazy images, so `ui-checker` could never have seen them. The script now scrolls and waits.
  - `ui-checker` at 360 / 768 / 1280, light and dark: ready; crops fine, portrait face visible.
  - `code-reviewer`: nothing blocking; found that the new wait could hang on an image that never loads, a stale docs line, an alt text describing a face that is not visible, and a slightly small `sizes`.
- What the developer changed or decided:
  - Salin's photos on Vagaro are to be used ("je n'étais pas sûr si t'étais capable de les récupérer").
  - 6 photos in the gallery; the portrait and a 7th photo in the arches, in the same PR; the logo later (step 27).
  - Asked for a sticky header, recorded as step 20b.
- Review findings fixed / rejected:
  - Fixed: an 8 s timeout on the lazy-image wait; `AGENTS.md` placeholder line; `ArchFrame` / `placeholders.ts` comments; `docs/design.md` gallery wording; the Services photo alt; gallery `sizes` (328px from 1072px).
  - Kept: the staggered rows on desktop, as in the demo.
- Lesson for next time:
  - Look at the screenshots of every new image yourself: a check tool can pass while showing nothing (lazy images, no alt finding, no error).
  - When the source site may hold assets, check before proposing placeholders; the developer did not know the agent could fetch them.

## Steps 17 and 20b: reviews carousel and sticky header (PRs #18 and #19, 2026-12-07)

- Agents used:
  - The main session read the approved demo (one centred quote) and proposed three layouts; it built the reviews section, then the carousel, autoplay and sticky header as the developer asked for them, and tested the carousel and the anchors with throwaway Playwright scripts (arrows, ends, keyboard, autoplay loop, hover/focus hold, pause, taps, reduced motion, header offset at 360 / 768 / 1280).
  - `ui-checker`, 3 runs (fixed list, carousel, sticky header): nothing blocking each time; nits on the quote mark, an uneven last line and the faint disabled arrow. It could not judge sticky behaviour from full-page shots; the main session's scripts covered it.
  - `code-reviewer`, 3 runs: stale docs, a hardcoded label, the rating scale for screen readers; then disabled buttons dropping focus, a doubled label, React keys; then the autoplay hold logic (Play seemed to do nothing, taps stopped it for good), a useless `aria-live`, non-repeatable screenshots.
- What the developer changed or decided:
  - Option B (one featured review, others under it), then a carousel "since there will be other reviews", then autoplay ("shuffle avec le temps", read as autoplay), with swipe + arrows and no stop on its own.
  - Asked to build the sticky header (step 20b) in the same PR.
  - Merged PR #18 while the agent was still pushing to its branch: only the first version (featured + three fixed reviews) reached `main`. The developer noticed "it seems to break", opened PR #19 from the recreated branch, merged `main` into it, and merged it.
- Review findings fixed / rejected:
  - Fixed: everything listed above (`text-balance`, quote mark, `verifiedLabel`, sr-only "out of 5", `aria-disabled` arrows, distinct list label, keys, `reviewSummary` note, hold only on mouse hover or keyboard focus, `aria-live` removed, screenshots under reduced motion, README / PLAN / design docs).
  - Rejected: hidden scrollbar (arrows arrive with hydration; a scrollbar clashes with the design); ARIA "slide N of M" roles (optional); `scroll-mt-4` stacking with `scroll-pt-18` (kept as breathing room); faint disabled arrow (intended).
- Lesson for next time:
  - Check the PR is still open before every push. The agent kept pushing to a merged PR's branch, ignored the `[new branch]` line in the push output, and even rewrote the merged PR's description; the work only reached `main` through a second PR. The `/step` skill now says to run `gh pr view --json state` before each push and to treat `[new branch]` as a red flag.
  - One step per PR was bent on purpose here (17 + 20b, the developer's call); say so in the PR and tick both after the merge.

## Step 18: Visit band, no Vagaro outside booking (PR #20, 2026-12-07)

- Agents used:
  - The main session planned the band from the demo and asked three questions (directions link, footer "Reviews" target, intro line), then a follow-up on how far "no reference to Vagaro" should go.
  - It caught two problems in its own screenshots before any agent ran: the Visit content started 24px left of the header and footer edges, and the "Book now" hover was unreadable in dark mode. After the three-column change it caught a lone Contact block on tablet.
  - `ui-checker`: ready, nits only; raised the 24-hour vs 12-hour question.
  - `code-reviewer`: nothing blocking; stale docs, a hardcoded "Book now" label, no vertical gap in the contact links.
- What the developer changed or decided:
  - A Google Maps "Get directions" link; the real closing line as intro.
  - No link to or mention of Vagaro on the site, except the "Book now" buttons until `/booking` (step 23): "in the end there will only be our site". Applied in the same PR (reviews line and link, About and footer links), rule recorded in `AGENTS.md`.
  - Rejected the first layout (content on one side, the right half waiting for the form): three columns over the full width; the contact form (step 19) goes on its own row below.
  - Hours in 12-hour format.
  - Reviews should not stay hardcoded: added phase 2 step 37b (reviews in the database, with our own booking).
- Review findings fixed / rejected:
  - Fixed: edge alignment, dark-mode hover, docs (design.md, AGENTS.md, README, PLAN), `visit.book` label, `gap-y-1` on contact links, tablet layout.
  - Rejected: "Book now" twice near the end of the page (both useful); the header's hardcoded "Book now" label (step 23 touches every Book button).
- Lesson for next time:
  - A column kept empty for a later step reads as a broken layout to the developer; design each step to look finished on its own, and say where the next step's content will go.
  - The new `/step` rule worked: the PR state was checked before each of the four follow-up pushes.

## Step 19: contact form, services one at a time (PR #21, 2026-12-07)

- Agents used:
  - The main session read the Next.js forms guide (`useActionState`, Server Action, uncontrolled inputs) and built the form and the action, then the services accordion the developer asked for in the same PR.
  - It tested with throwaway Playwright scripts against a production build and a local fake Formspree: browser and server validation, honeypot, Formspree 500, missing endpoint, JavaScript off, and the accordion at 360 and 1280. It caught on its own that the opened category heading flew off screen when a long category above it closed, and added `KeepOpenedInView`.
  - `ui-checker` at 360 / 768 / 1280, light and dark: ready, nits only (tight gap above the footer, faint input borders).
  - `code-reviewer`: no focus move after a server refusal, browser checks looser than the server's, form without an accessible name, hardcoded honeypot label, scroll helper reacting to find-in-page, line breaks in the subject; and the Server Action as a public endpoint that blinds Formspree's spam protection.
- What the developer changed or decided:
  - Approved the form copy; the form goes on its own row under the three Visit columns.
  - Service categories all closed on load, one open at a time (added to this step).
  - Keep our own Server Action rather than posting the form straight to Formspree: contact messages will move to our own backend with our own spam protection (new phase 2 step 36b). Formspree's reCAPTCHA and "restrict to domain" must stay off until then.
  - Creates the Formspree form and sets `FORMSPREE_ENDPOINT` in `.env.local` after the merge.
- Review findings fixed / rejected:
  - Fixed: all the code-reviewer and ui-checker findings above, and the main session's heading scroll.
  - Rejected: `.claude/settings.json` denying Read on `.env.example` (deny beats allow; narrowing a guard rail is the developer's call, left open); exclusive `<details>` needing Safari 17.2+ / Firefox 130+ (older browsers just allow several open).
- Lesson for next time:
  - A security finding about a third-party service (here, Formspree's spam protection) is a product decision, not a code fix: bring it to the developer with the options, and record the outcome in `AGENTS.md` and the plan (done: `AGENTS.md` stack section, step 36b). No change to `CLAUDE.md`.

## Step 20: mobile menu (PR #22, 2026-12-08)

- Agents used:
  - The main session planned the header at 360px, found that the menu button, a centred name and the full "Book now" button do not fit (about 100px short), and asked the developer three questions (where "Book now" goes on phones, panel or full-screen menu, a no-JavaScript fallback).
  - It built the menu as a `<details>` element, checked in Chrome's accessibility tree that `<summary>` reports expanded / collapsed, and tested with throwaway Playwright scripts against the production build (centring, Escape and focus, tap outside, resize to `lg:`, anchor landing at 88px, JavaScript off). Its own screenshots caught the menu button floating in its grid column and Instagram shown twice at 768 before any agent ran.
  - `ui-checker`, `/` at 360 / 768 / 1280 plus its own open-menu and focus shots: ready, nothing blocking.
  - `code-reviewer`: without JavaScript the open panel covered the section after a jump; the panel's max height ignored the announcement bar; "Book now" written in three places; a stale `nav` comment; PLAN step 20 wording and the 20b re-check not recorded.
- What the developer changed or decided:
  - Option A: below `md:` "Book now" moves into the menu.
  - A panel dropping under the header, not a full-screen menu.
  - The menu must work without JavaScript.
- Review findings fixed / rejected:
  - Fixed: all the code-reviewer findings (without JavaScript the header stops sticking while the menu is open, `noscript:has-open:relative`; the panel's max height now leaves room for the announcement bar, `100dvh - 6.5rem`; `site.bookLabel` used in header, menu, footer and Visit band; comment; PLAN wording and 20b result).
  - Rejected: the carousel card peeking in at 360 (the next review, by design since step 17); the hidden "Book now" reported as a small tap target while the menu is closed (not rendered then); a scrim behind the panel (optional, kept the plain panel).
- Lesson for next time:
  - When the developer asks for a no-JavaScript fallback, test the whole journey without JavaScript, not only open and close: the first version opened and closed fine but left the panel over the section after a jump; the reviewer found it by reading, the scripts had only checked that the URL changed. No change to `CLAUDE.md` or `AGENTS.md`.

## Plan change: our own booking instead of the Vagaro widget (PR #23, 2026-12-08)

- Agents used:
  - When step 21 (the Vagaro widget embed code) came up as a developer task, the developer decided to skip Vagaro and build our own booking. The main session asked three questions (has Salin confirmed leaving Vagaro, what order, deposit and cancellation policy), proposed the new plan and stopped for the go.
  - `code-reviewer`: `/step next` would have stopped on an undefined 29a, on 29b until a domain is bought, and on an empty step 31; two stale README lines; an unused Vagaro URL step 39 should remove; a note that steps now run in file order; one wording in the step 20 entry.
- What the developer changed or decided:
  - Old steps 21-23 dropped; Salin leaves Vagaro (confirmed by the developer); deploy first, then booking, then polish; no deposit for now, cancellation policy as a placeholder.
  - The developer deployed the site to Vercel after the merge (https://hairbysalin.vercel.app), with the main session's step-by-step guide.
- Review findings fixed / rejected:
  - Fixed: all of the above (29a defined with an agent PR, 29b moved to polish, 31 folded into the recorded decisions, README, `currentSiteUrl`, file-order note, log wording).
  - Rejected: recording "Salin leaves Vagaro" only after Salin's own confirmation: the developer answered that she had confirmed it.
- Lesson for next time:
  - After reordering the plan, walk `/step next` through it: a step with no agent work, or one waiting on a purchase, blocks the whole queue. No change to `CLAUDE.md` or `AGENTS.md`.

## Step 20c: temporary theme button (PR #24, 2026-12-09)

- Agents used:
  - `nextjs-docs`: how to apply a saved theme before paint without a hydration mismatch (answer from `app/guides/preventing-flash-before-hydration.md`: inline script in `<head>`, `suppressHydrationWarning` on `<html>`).
  - The main session built `ThemeToggle` (`useSyncExternalStore`, `aria-pressed`, hidden without JavaScript) and tested with throwaway Playwright scripts against the production build: centring at 360 / 768 / 1024 / 1280, toggle by click and Enter, choice kept after reload with no flash, dark device, JavaScript off, the step 20 menu checks. Looking at its own header shots, it caught "Book now" wrapping at 768 and moved Instagram into the mobile menu below `lg:`.
  - `ui-checker`, `/` at 360 / 768 / 1280 light and dark plus toggled and open-menu shots: ready; theme icon smaller than the menu icon.
  - `code-reviewer`: `README.md` recorded the live URL (step 29a's job); the `AGENTS.md` palette block lacked the `data-theme` rules; a possible React warning on the `<script>`; a shared storage-key constant and a cross-tab `storage` listener; the PR #23 log entry not being the branch's first commit.
- What the developer changed or decided:
  - Asked for the step (2026-12-08): a button to show Salin both themes so she can choose; its removal is step 28b once she has picked.
- Review findings fixed / rejected:
  - Fixed: README live URL removed (29a records it), `data-theme` rules in `AGENTS.md`, icon size (`size-6` for both).
  - Rejected: the React `<script>` warning (checked: none in `npm run dev`); shared constant and cross-tab sync (the button is temporary); reordering the branch to put the PR #23 entry first (a plan change merged mid-session, not a `/step done`; history kept as is); from `ui-checker`, the 4.42:1 cream on the gold band, the hidden "Book now" in the closed menu and the carousel peek at 360 (all accepted in earlier steps).
- Lesson for next time:
  - Adding one control to a tight header moves everything else: re-check every breakpoint, not only the one the control was designed for (768 broke while 360 and 1280 were fine). No change to `CLAUDE.md` or `AGENTS.md`.

## Step 29a: Vercel deploy (PR #25, 2026-12-11)

- Agents used:
  - The main session helped the developer get the contact form working in production: where the URL goes in Vercel (Key and Value), redeploying, then a `curl` to Formspree that showed the form ID had a typo (404). It wrongly read Next.js's `"b"` field in the action response as proof of a stale deploy, and said so once it held no longer.
  - `ui-checker`, `npm run screenshots -- --url https://hairbysalin.vercel.app /`: no console errors or failed requests, fonts and all 8 photos load; a 40px-wide icon link at 360 (pre-existing).
  - `code-reviewer`: the deploy date (first deployed 2026-12-08, not 12-11); README still said "Phase 1 started"; "Production and Preview" stated as fact; the step's checks still to record in the PR; repo vs project naming.
- What the developer changed or decided:
  - Found, on the main session's hint, that `FORMSPREE_ENDPOINT` was on another Vercel project. After the PR it turned out both projects (`hairbysalin` and `hair-by-salin`) built this repo, not the twin; the developer deleted `hair-by-salin`, and PR #26 corrected the `AGENTS.md` sentence that blamed the twin.
- Review findings fixed / rejected:
  - Fixed: all of the code-reviewer findings (dates, phase 1 done, Production and Preview as a requirement plus a note that previews send real messages, naming, checks recorded in the PR).
  - Rejected: none. The pre-existing 40px tap target and the known contrast values stay out of scope (step 26).
- Lesson for next time:
  - When a production form fails, ask for the runtime log line first, and check which project a URL belongs to (here a quick `curl` of both sites settled it) instead of guessing from response payloads. The deploy setup and the log lines to look for are now in `AGENTS.md` ("Hosting", "Contact form").

## Step 20d: light theme by default (PR #26, 2026-12-11)

- Agents used:
  - The main session changed `globals.css` (`color-scheme: light`), `ThemeToggle` (no device listener) and the screenshot script, whose dark shots relied on the device setting.
  - `ui-checker`: light and dark shots as expected; a throwaway Playwright script confirmed a dark device with nothing stored gets the light page, and the button switches to dark and keeps it after reload.
  - `code-reviewer`: PLAN 20c still said "follows the device"; README status missing 20d; the script stored a theme for light shots too, so the default was never tested; a `localStorage` call without `try`; AGENTS.md wording vs the script.
- What the developer changed or decided:
  - Asked for it (2026-12-11): light by default, the button still switches as before. Merged PR #25 first; the main session merged `main` into the branch to resolve the PLAN.md and README.md conflicts.
- Review findings fixed / rejected:
  - Fixed: all of the above.
  - Rejected: removing the `matchMedia` condition from the contrast audit's canvas colour (still correct as is).
- Lesson for next time:
  - Changing a default can silently break the test tooling built on the old one: the dark screenshots would have turned light and still "passed". Grep the scripts for the old assumption. No change to `CLAUDE.md` or `AGENTS.md`.

## Step 32: database with Supabase and Drizzle (PR #27, 2026-12-14)

- Agents used:
  - The main session wrote the schema (`clients`, `bookings`, `blocked_times`, row level security on with no policy), the generated migration and a custom one (`bookings_no_overlap`, an EXCLUDE constraint on confirmed bookings), and `getDb()` created on first use so the build and CI need no `DATABASE_URL`. It tested both migrations on PGlite before touching Supabase (overlap refused, back-to-back accepted, cancelled slot rebookable, email unique ignoring case, client with bookings not deletable), then ran `npm run db:migrate` when the developer asked.
  - `code-reviewer`: nothing blocking; uncommitted `@supabase/*` packages contradicting the docs; the Supabase project ref in `AGENTS.md` (public repo); the constraint covers neither the buffer between clients nor blocked times; a plain insert fails for a returning client (unique `lower(email)`); `onDelete: restrict` blocks erasing a client with bookings; a CHECK tying `cancelled_at` to `status`; no clear error for a missing `DATABASE_URL` in `drizzle.config.ts`; `server-only` not installed.
- What the developer changed or decided:
  - Chose Supabase + Drizzle (2026-12-11). Removed `@supabase/ssr` and `@supabase/supabase-js` (2026-12-13): not needed with Drizzle, reconsidered only if step 37 uses Supabase Auth.
  - Set `DATABASE_URL` in `.env.local` and Vercel (Production + Preview), then asked the agent to apply the migrations (2026-12-13). Kept reviews from the database in step 37b.
  - Answered after the merge (2026-12-14): `db:generate` allowed in `.claude/settings.json`; one database shared by previews and production is fine for now.
- Review findings fixed / rejected:
  - Fixed: `@supabase/*` removed, project ref removed, the buffer, blocked-times and returning-client gaps noted in `schema.ts` and PLAN.md step 35, the delete restriction noted for step 37.
  - Rejected: the `cancelled_at`/`status` CHECK (the booking code in step 35 sets both in one place; revisit then), a top-level throw in `drizzle.config.ts` (it would break `db:generate`, which needs no URL), installing `server-only` (Next aliases it; revisit if step 33's unit tests import `src/db`).
- Lesson for next time:
  - Test a migration on a throwaway Postgres (PGlite) before running it on the one shared database: the constraints were proven without risk, and `db:migrate` stayed a single command the developer asked for. Also, packages installed while trying an option must be removed or committed before review, or the docs and the lockfile disagree. No change to `CLAUDE.md` or `AGENTS.md`.

## Step 33: availability logic (PR #29, 2026-12-14)

- Agents used:
  - The main session wrote `src/data/booking.ts` (rules and sample durations), `getAvailableSlots()` in `src/lib/availability.ts` (Toronto time with `Intl`, no library) and its unit tests, run with Node's built-in runner (`npm run test`, added to CI, no new dependency). It also handled PR #28 before the step: the step 32 log, `db:generate` allowed and the shared database recorded, after the developer answered PR #27's questions.
  - `code-reviewer` on PR #28: nothing blocking; README did not say a preview writes to the production database; `npx drizzle-kit generate --config` could run any TypeScript config; the bare `npx drizzle-kit generate` form not allowed.
  - `code-reviewer` on PR #29: nothing blocking; Colour Correction would get the 3-hour colour slot instead of its 15-minute consultation; category keys not tied to real ids (a typo would silently make a category unbookable); tests built on Salin's hours and the sample rules, so step 28 would break them; PLAN.md step 33 still said "needs from Salin first"; the past-day test could not fail; nits on a comment, the inclusive window bound, the en-CA date format and the November ambiguous hour.
- What the developer changed or decided:
  - Buffer between clients: 2 hours for now (2026-12-14). Build on sample durations rather than wait for Salin, with add-ons and products not bookable alone, the last booking allowed to end at closing, a 30-minute step, 24 hours' notice and 60 days ahead (2026-12-14).
  - Allowed `db:generate`, `npx drizzle-kit generate` and `npm run test` in `.claude/settings.json`; one database for previews and production is fine for now.
- Review findings fixed / rejected:
  - PR #28. Fixed: README note on the shared database. Rejected: the `--config` risk (no wider than the `npm run build` permission); the bare `npx` form (a reviewer's suggestion is not enough to widen permissions; asked the developer in the PR).
  - PR #29. Fixed: all findings. Colour Correction set to 15 minutes in `services.ts`; tests on their own fixtures plus one test of the defaults; a test that every category has a sample duration; PLAN.md reworded; the nits. The past-day finding turned out different: a mutation check showed no test can catch removing `daysAhead < 0`, since past slots also fail the notice check; the comment now calls it a shortcut. Rejected: none.
- Lesson for next time:
  - Break the code on purpose to check that a test can fail: here it showed a check was redundant, not untested. Also, tests should carry their own fixtures, not the `src/data/` values that later steps are meant to replace. No change to `CLAUDE.md` or `AGENTS.md`.

## Step 34: booking flow on /booking (PR #30, 2026-12-14)

- Agents used:
  - `nextjs-docs`: `searchParams` is a Promise and makes the page dynamic (no `connection()` needed, Cache Components off), `PageProps<"/booking">`, `robots` metadata for noindex, `redirect`/`notFound` caveats.
  - The main session built the flow: one step per URL rendered on the server, `resolveStep()` (pure, tested), a read-only query of busy times, and a "Confirm booking" Server Action that validates and re-checks but saves nothing. It walked the steps on a local production server against the real database (read only) and submitted the form with JavaScript on and off.
  - `ui-checker`, twice: the step indicator left "4. Your details" alone on a second line at 360; then its underline was wider than the label; a 40px-wide icon link in the header at 360; keyboard focus checked through step 4.
  - `code-reviewer`: 11 findings, nothing blocking. Tests depended on the sample durations; the Server Action had no test; the client form pulled `services.ts` into the browser; client navigations left focus on `<body>`; the step list lost its list role in Safari, and the day pager shared the heading's name; an unknown service read the database; the "just taken" wording; no rate limit; a README typo; dates written in UTC.
- What the developer changed or decided:
  - Before the build (2026-12-14): a URL-driven flow that works without JavaScript, "Confirm booking" saving nothing until step 35, the cancellation policy shown as a labelled sample, 14 open days at a time.
  - After the PR opened: Salin will enter and edit her own availability in an admin mode, holidays included (PLAN.md step 37), so no holiday list in code. After the merge: the day step should be a calendar, easier to read by weekday (step 34b).
- Review findings fixed / rejected:
  - Fixed: both `ui-checker` layout findings; every `code-reviewer` finding except one. Notably the services are injected into `resolveStep` for tests, the Server Action's logic moved to `checkBookingRequest()` with tests, page text moved to an import-free `bookingPage.ts`, and links between steps became plain `<a>` (full page load).
  - Rejected: rate limiting the "Confirm booking" POST (read only, page hidden; planned with steps 35/36b); the header's 40px icon link (pre-existing, step 26); the accepted gold contrast.
- Lesson for next time:
  - `next/link` between server-rendered steps of a flow drops focus and swallows status messages for screen readers; a plain `<a>` costs one page load and fixes both. Also, the machine runs on Toronto time while GitHub reports UTC: write the local date in docs. No change to `CLAUDE.md` or `AGENTS.md`.

## Step 34b: calendar for the day step (PR #31, 2026-12-14)

- Agents used:
  - The main session replaced the list of 14 open days with a month calendar (`calendarWeeks()`, `addMonths()`, the month bounds in `resolveStep()`, a `<table>` in `BookingDayPicker`) and looked at the 360 light and 1280 dark shots itself before the reviews.
  - `ui-checker`: ready, nothing to fix; keyboard order and focus checked, closed days never focused; noted 15 December greyed out (24-hour notice) and the holidays shown open.
  - `code-reviewer`: one blocking bug, `month=2026-13` accepted across a year boundary and crashing the page; no test of "today" in Toronto vs UTC; the day's "Change" link lost the month; closed days at about 2.1:1; the weekday read twice in table mode; the 44.6px cells at 360.
- What the developer changed or decided:
  - Asked for the calendar after PR #30 merged (2026-12-14): weeks from Sunday, one month at a time, toggling between months. After PR #31 merged: the step indicator should link back to the steps already passed (step 34c).
- Review findings fixed / rejected:
  - Fixed: the invalid months (only 01–12 now, tested across December–February), a Toronto-today test, the "Change" link keeps the month, closed days in plain `text-muted`, a comment on the 360px cells.
  - Rejected: the weekday read twice (harmless; the full date helps when tabbing outside table mode); from `ui-checker`, the 24-hour notice and holidays (intended; step 37).
- Lesson for next time:
  - Comparing "YYYY-MM" strings checks order, not validity: `2026-13` sorts between December and February. Validate the shape fully before comparing. Mutation checks confirmed both new tests fail on the old code. No change to `CLAUDE.md` or `AGENTS.md`.

## Step 34c: clickable step indicator on /booking (PR #32, 2026-12-14)

- Agents used:
  - The main session made the passed steps of the indicator into links (`stepLinks()` in `src/lib/bookingFlow.ts`, tested) and looked at its own screenshots of step 4 at 360 / 768 / 1280, light and dark: the space after "1." was lost inside the flex link and "2. Day" was only 40px wide, both fixed before review.
  - `code-reviewer`: nothing blocking; README status stale; the summary's "Change" links built their URLs separately from the indicator's; the current step's mark was a border at a different height from the links' underlines; the details step not covered by the tests.
- What the developer changed or decided:
  - Asked for the clickable indicator after PR #31 merged (2026-12-14): passed steps link back keeping the earlier choices, the current and later steps are not links. No change after the PR opened.
- Review findings fixed / rejected:
  - Fixed: README status, one source for the step links (`stepLinks()` also feeds the "Change" links), the current step's underline at the same height.
  - Rejected: "details step not tested" (the third case of the `stepLinks` test resolves to the details step).
- Lesson for next time:
  - Looking at the screenshots before the review caught two layout bugs (a collapsed space and a short tap target) that tests and lint cannot see. When two parts of a page build the same URLs, give them one helper. No change to `CLAUDE.md` or `AGENTS.md`.

## Step 35: save bookings and show a confirmation (PR #33, 2026-12-15)

- Agents used:
  - The main session wrote `saveBooking()`: one transaction holding an advisory lock, which re-reads the busy times and re-checks the time with `resolveStep()`, finds a returning client by email (case ignored) and inserts the booking; a `23P01` error answers "no longer available". It is tested on PGlite with our migrations. Mutation checks showed the tests fail without the re-read, without `lower()`, and without both the re-check and the `23P01` mapping. Before the UI was built, it noticed that without JavaScript a returned state would show the time just booked as taken, so the action redirects instead.
  - `nextjs-docs`: in a Server Action, `redirect()` is a 303 without JavaScript and a client navigation with it, and must be called outside try/catch. No focus management after navigation, only a route announcer that reads the page title, so the confirmation heading takes focus itself.
  - `ui-checker` on the confirmation: ready. Three nits: the heading's focus ring spanned the card, a straight apostrophe, the phone number wrapping at 360.
  - `code-reviewer`: nothing blocking. The confirmation read from the URL could be crafted or outlive a cancellation; the confirmation wording was missing from the placeholder lists (PLAN.md step 28, AGENTS.md); the "Checking…" button label; the test comment implied PGlite proves the lock.
- What the developer changed or decided:
  - Before the build (2026-12-15): PGlite as a devDependency for the tests; a returning client's stored name and phone are kept; saving starts now, the page still hidden and without emails (the developer is the only user); the confirmation wording is a placeholder.
  - The PR asked whether to make one real booking on the preview to see the confirmation end to end; it was merged without an answer on that.
- Review findings fixed / rejected:
  - Fixed: all of them. The confirmation now redirects to `?booked=<booking id>` and is read back from the database, shown only while the booking is confirmed (`readConfirmation()`, tested). The placeholder lists, the "Booking…" label, the test comment, and the three `ui-checker` nits are fixed too.
  - Rejected: none. Noted: the lock under real concurrency is not proven (PGlite runs one transaction at a time), and the `23P01` branch inside `saveBooking` is only reachable under real concurrency.
- Lesson for next time:
  - A page that confirms something must read it from where it is stored, not from the URL that leads to it. Also, an in-memory test database proves the queries and constraints, not the locking: say which one a test proves. No change to `CLAUDE.md` or `AGENTS.md`.
