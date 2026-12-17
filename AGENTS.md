# AGENTS.md

Instructions for any coding agent working in this repo (Claude Code, Codex, Cursor...).
Claude-specific setup (subagents, hooks, permissions) is in `CLAUDE.md`. The roadmap is in `PLAN.md`.

## What this repo is

The marketing site for **Hair by Salin**, built agent-first: agents write the code, a human (the developer) sets direction, reviews every pull request and merges.
A twin repo, written by hand, exists at `../salin_website` (GitHub: `albertbun8/hair-by-salin`). Same product, same design. Comparing the two is part of the point.

**Goal:** replace Salin's current Vagaro page (https://mysite.vagaro.com/hairbysalin/home) with a complete site of our own, with our own booking system built in, then host it (Vercel, custom domain). Order (developer, 2026-12-08): deploy the showcase site, then build booking, then polish.

## Roles

- **Developer (human):** picks the next step, answers content and design questions, reviews and merges PRs. Only the developer merges into `main`.
- **Agents:** plan the step, implement it on a branch, verify it, get it reviewed, open the PR, then apply review feedback.

## Workflow: one PLAN.md step = one branch = one PR

1. **Read first.** Read `PLAN.md`, the files the step touches, and the relevant guide in `node_modules/next/dist/docs/` (this Next.js version differs from training data).
2. **Plan.** State in a few lines what will change and why. If the step is ambiguous or needs content only Salin can give, stop and ask; do not guess.
3. **Branch.** `git switch -c <type>/<short-name>` from an up-to-date `main`. Types: `feat`, `fix`, `chore`, `refactor`, `docs`, `test`.
4. **Implement.** Keep the diff to the step. No drive-by refactors and no new dependency without saying why in the PR.
5. **Verify.** Run what CI runs: `npm run format:check`, `npm run lint`, `npm run test`, `npm run test:hooks` and `npm run build` must pass. For UI work, look at the page at 360px, 768px and 1280px, in light and dark mode.
6. **Review.** Get an independent review of the diff (see the reviewer agent in `CLAUDE.md`), fix what holds up, and note what was rejected and why.
7. **PR.** Small commits with typed messages (`feat: add site header`). Push the branch and open a PR using the template below (also in `.github/pull_request_template.md`). Never merge it.

8. **After merge.** The step is ticked in `PLAN.md` and logged in `docs/ai-log.md`, as the first `docs:` commit of the next step's branch (Claude Code: `/step done`, then `/step <N>`).

**CI and protection.** The `ci` workflow (`.github/workflows/ci.yml`) runs `format:check`, `lint`, `test`, `test:hooks` and `build` on every PR and on `main`. `main` is protected on GitHub, for admins too: changes only through a PR, the `ci` check green and the branch up to date with `main`, no force push, no deletion. If CI fails, fix it on the branch; never ask to lift the protection to get a change in.

**Keep the docs current.** `AGENTS.md`, `CLAUDE.md`, `PLAN.md`, `README.md` and `docs/design.md` must always match reality. Whenever a decision, a convention, the plan, the design or the project status changes, update the affected files in the same PR (or in a `docs:` commit if no code changes). A step is not done while these files are stale.

### PR description template

```
## Step
PLAN.md step N: <title>

## What changed
- ...

## How it was verified
- lint / build: pass
- visual check: 360 / 768 / 1280, light + dark (screenshots if UI)

## Review
- Findings fixed: ...
- Findings rejected (and why): ...

## Questions for the developer
- ...
```

## Hard rules

- Never push to `main`, merge a PR, force-push, rewrite published history or delete branches you did not create.
- Never commit secrets. `.env*` stays untracked (except `.env.example`, which lists the variables with empty values); the Formspree endpoint and any keys go in env vars.
- Never invent reviews, credentials, prices presented as real, or facts about Salin. Placeholder content is marked with a `// TODO: placeholder` comment and is obviously sample data.
- Commits carry no `Co-Authored-By` trailer and no "generated with" line. AI use is documented openly in this file, `CLAUDE.md` and `PLAN.md`, not in commit metadata.
- If a check fails and you cannot fix it, say so in the PR. Do not disable lint rules or type checks to get green.

## Stack

- Next.js 16 (App Router, `src/` directory, Turbopack), React 19, TypeScript (strict)
- Tailwind CSS v4: no config file; the theme lives in `src/app/globals.css` (`@theme`). Tailwind runs through the `@tailwindcss/turbopack` loader declared in `next.config.ts` (no PostCSS config).
- Fonts via `next/font/google` in `layout.tsx`: Cormorant Garamond (display, `font-serif`, 300/400/500 + italic) and Jost (text, `font-sans`, 300/400/500; body text is Jost 300), mapped to Tailwind in `@theme inline`. Only weights 300/400/500 are loaded: no `font-semibold`/`font-bold` (use `font-medium` for emphasis), and italics only in `font-serif` (Jost has no italic loaded)
- Prettier (default config) for formatting
- Hosting: Vercel, live at https://hairbysalin.vercel.app (first deployed by the developer on 2026-12-08, contact form working there since 2026-12-11; custom domain later, step 29b). The Vercel project behind that URL is the only one linked to this GitHub repo (a second one, `hair-by-salin`, was deleted by the developer on 2026-12-11: it built the same repo and held the env variable by mistake). Vercel's GitHub integration builds every PR as a preview deploy (its URL is posted on the PR) and every push to `main` to production; nothing is deployed by hand. Environment variables are set in the Vercel project (Settings → Environment Variables); `FORMSPREE_ENDPOINT` must be ticked for Production and Preview, or the form fails on PR previews. A variable only reaches deploys built after the change: redeploy after editing one. A preview's form sends real messages to the same Formspree inbox.
- Contact form: Formspree, through a Server Action (`src/app/actions/contact.ts`); the endpoint is `FORMSPREE_ENDPOINT` in `.env.local` and in the Vercel project (the full URL, e.g. `https://formspree.io/f/<id>`), never `NEXT_PUBLIC_`. If the form answers "failed", the reason is in the Vercel runtime logs (`FORMSPREE_ENDPOINT is not set`, `Formspree answered <status>`, `Formspree request failed`). Who receives the messages is set in the Formspree dashboard (the developer's address for now, Salin's later). Formspree sees every message coming from our server, so its reCAPTCHA and "restrict to domain" settings must stay off. Formspree is temporary: step 36b moves contact messages to our own backend.
- Email (step 36, developer, 2026-12-17: Resend, called with plain `fetch`, no SDK): `sendEmail()` in `src/lib/email.ts` posts to Resend's REST API, with an `Idempotency-Key` per booking and email so a retry does not send twice. Server-only variables, in `.env.local` and in the Vercel project (Production and Preview), never `NEXT_PUBLIC_`: `RESEND_API_KEY`, `EMAIL_FROM` (the sender, e.g. `Hair by Salin <onboarding@resend.dev>`) and `BOOKING_NOTIFY_EMAIL` (who is told about each new booking: the developer's address for now, Salin's later). Without the key or the sender nothing is sent and the Vercel logs say so; bookings still work. Until a domain is verified in Resend (after step 29b), Resend only delivers to the address of its account owner, from `onboarding@resend.dev`: clients receive nothing yet. A preview sends real emails too.
- Database (step 32, developer: Supabase + Drizzle, 2026-12-11): Postgres on Supabase (the project linked to this repo), queried with Drizzle ORM over the `postgres` driver. Schema in `src/db/schema.ts` (`clients`, `bookings`, `blocked_times`; services and hours stay in `src/data/`), client in `src/db/index.ts` (`getDb()`, server only, created on first use so pages without the database build and run without it). Migrations are SQL files in `drizzle/`, generated from the schema with `npm run db:generate` and committed; never edit an applied one. Constraints Drizzle cannot express go in a custom migration (`drizzle-kit generate --custom`), like `bookings_no_overlap`, which refuses two overlapping confirmed bookings. Every table has row level security on and no policy, so Supabase's public Data API (anon/publishable key) cannot reach them; our server connects as the database owner. `DATABASE_URL` is Supabase's **Transaction pooler** connection string (port 6543, hence `prepare: false`), in `.env.local` and in the Vercel project (Production and Preview), never `NEXT_PUBLIC_`; the Supabase API URL and publishable key are not what Drizzle needs. Previews and production share the one database (developer, 2026-12-14: fine for now; to revisit before real bookings start, step 39). First migrations applied on 2026-12-13 (the developer set `DATABASE_URL`, then asked the agent to run `db:migrate`).
- Booking: our own system on `/booking` (PLAN.md phase 2; developer, 2026-12-08: no Vagaro widget, Salin leaves Vagaro, no deposit for now). Until it goes live (step 39), "Book now" links to `https://mysite.vagaro.com/hairbysalin/book-now`. The flow (step 34) is built and reachable at `/booking` but not linked and `noindex`: one step per URL (`?service=&month=&date=&time=`, rendered on the server, so it works without JavaScript), the step chosen by `resolveStep()` in `src/lib/bookingFlow.ts`, the confirmed bookings and blocked times read in `src/lib/bookingQueries.ts`. Its "Confirm booking" Server Action (`src/app/actions/booking.ts`, logic in `checkBookingRequest()`, `src/lib/bookingRequest.ts`) validates the details and saves the booking (step 35) with `saveBooking()` (`src/lib/bookingSave.ts`): one transaction holding a single advisory lock (`pg_advisory_xact_lock`), so saves run one at a time, which reads the busy times again, re-checks the time with `resolveStep()` (buffer and blocked times included), finds a returning client by email (case ignored, their stored name and phone kept: developer, 2026-12-15) or adds them, then inserts; the `bookings_no_overlap` constraint is the last guard (its error, `23P01`, answers "no longer available"). It then redirects to `?booked=<booking id>`, the confirmation (`readConfirmation()`: the booking read back from the database, shown only while it is confirmed, service and time only, nothing about the client), a 303 without JavaScript, so a reload does not post again. Once saved, the action emails the client a confirmation and Salin a notice (step 36, `sendBookingEmails()` in `src/lib/bookingEmails.ts`, text in `src/data/bookingEmails.ts`), awaited before the redirect (not `after()`, which Next.js runs best-effort); a failed email is logged by booking id and never undoes the booking. The page is still hidden, and the developer is the only user for now (2026-12-15). Reminders come in step 36a. The page's text is in `src/data/bookingPage.ts`, which imports nothing, so the client form does not ship the service menu. Links between steps are plain `<a>` (a full page load), so screen readers announce the new step.

## Commands

- `npm run dev`: dev server on http://localhost:3000 (also rewrites the Next.js block at the end of this file; commit it, don't fight it)
- `npm run build`: production build
- `npm run lint`: ESLint
- `npm run format`: format everything with Prettier (from step 3, a hook also formats each edited file)
- `npm run format:check`: check formatting without writing
- `npm run test`: unit tests (`src/**/*.test.ts`) with Node's built-in runner (Node runs the TypeScript directly). `src/lib/bookingSave.test.ts` runs our migrations on PGlite (`@electric-sql/pglite`, Postgres in WebAssembly, in memory; a devDependency since step 35), so saving is tested against a real Postgres without touching the shared database. PGlite has one connection: it cannot prove the lock under real concurrency.
- `npm run test:hooks`: tests for the Claude Code guard hook (`.claude/hooks/`)
- `npm run db:generate`: write a SQL migration in `drizzle/` from the changes in `src/db/schema.ts` (`npx drizzle-kit generate --custom --name <name>` for an empty one to fill by hand)
- `npm run db:migrate`: apply the pending migrations to the database in `DATABASE_URL` (read from `.env.local`). It changes the one shared database (previews and production included): agents run it only when the developer asks.
- `npm run screenshots -- [paths]`: Playwright screenshots at 360 / 768 / 1280 px, light and dark, plus automatic UI checks, in `.screenshots/` (gitignored). It scrolls the page first so lazily loaded images are in the shots. The dark shots store the theme button's choice (`theme=dark` in `localStorage`), since the site no longer follows the device. It emulates `prefers-reduced-motion: reduce`, so moving parts (the review carousel) stay still and shots are repeatable. Uses the installed Google Chrome; elsewhere run `npx playwright install chromium` first.

## Design

- **Read `docs/design.md` first**: layout reference (Studio Luna), palette reference, merged section order, open decisions.
- Reference demo: https://claude.ai/artifact/KysNDLfamntR4diGiatj31 (earlier: https://claude.ai/artifact/6MAiHYPpD5V9yHiYiRGCYB)
- Layout inspired by a "Studio Luna" mockup: centred header with the name (sticky), marble hero, arch-framed photos, full-width gold bands for About and Visit, a gallery with a taller middle column.
- Section order: Announcement bar → Header → Hero (marble) → Facts strip → Services → About (band) → Gallery → Review → Visit + contact form (band, footer inside the band).
- Approved by the developer on 2026-12-05: one button in the hero, uppercase section titles, italic gold accent in the headline.
- Mobile-first: write the phone layout first, then `md:` (≥768px) and `lg:` (≥1024px).
- Palette in `@theme`, each colour with a `light-dark()` value. The site is light by default, whatever the device (developer, 2026-12-11, PLAN.md 20d); until Salin picks a theme, a temporary header button switches to dark (`data-theme="dark"` on `<html>`, PLAN.md steps 20c and 28b). Use the classes (`bg-sand`, `text-gold`, `border-line`, `bg-band text-onband`), never raw hex in components. Tailwind's default colours are removed (`--color-*: initial`, decided 2026-12-05), so `text-white` or `bg-zinc-100` do not exist; only `transparent` and `current` remain. The real file is `src/app/globals.css`:

```css
/* Light by default (PLAN.md 20d). */
:root {
  color-scheme: light;
}
/* Temporary theme button (PLAN.md 20c, removed in 28b). */
:root[data-theme="dark"] {
  color-scheme: dark;
}

@theme {
  --color-*: initial;
  --color-bg: light-dark(#f6f1eb, #1c1815);
  --color-alt: light-dark(#fbf8f4, #231e1a);
  --color-sand: light-dark(#e6daca, #2e2722);
  --color-wheat: light-dark(#d8c4a6, #5c4b39);
  --color-ink: light-dark(#2a2522, #efe7dd);
  --color-hero-ink: light-dark(#4a3a2c, #efe7dd);
  --color-muted: light-dark(#6b5f55, #b5a797);
  --color-gold: light-dark(#8b6a3e, #d2ae7c);
  --color-band: light-dark(#8b6a3e, #4e3923);
  --color-line: light-dark(#dccfbe, #3a322b);
  --color-onband: #f6f1eb;
}
```

## Conventions

- Components in `src/components/`, one file per component in PascalCase (`SiteHeader.tsx`).
- Editable content (services, prices, hours, gallery captions, site info) lives in `src/data/*.ts`, never hardcoded in components.
- Logic without UI (booking availability) goes in `src/lib/`, with its unit tests next to it (`availability.test.ts`). Files those tests load use relative imports with the `.ts` extension (`../data/hours.ts`, allowed by `allowImportingTsExtensions`), since Node does not resolve `@/` or extensionless paths; components keep `@/`.
- Server components by default; `'use client'` only where state or events are needed (mobile menu, contact form, booking details form, booking confirmation (focuses its heading), review carousel, the services accordion's scroll helper, the temporary theme button).
- Images in `public/images/`, rendered with `next/image`.
- Accessibility: 44px tap targets (`min-h-11`), visible focus (`focus-visible:outline-*`), `alt` on every image, an expanded state on the menu button (the mobile menu is a `<details>`, whose `<summary>` exposes it natively; a `<button>` needs `aria-expanded`), external links with `target="_blank" rel="noopener noreferrer"` plus an sr-only "(opens in a new tab)".
- Phone numbers: store a display value and a `tel:` href separately (`phone`, `phoneHref`).

## Content facts

- Real: name "Hair by Salin" (lowercase "by"), stylist Salin Han, Kanata, Ontario, 15+ years of experience, specialities: luxury colour, blonding, modern styling. Address, public on Vagaro (developer, 2026-12-06: no need to call it a private studio): 471 Terry Fox Drive, Unit 60, Kanata (Ottawa), ON K2T 0A3, located in Visualize Hair Concept. Bio (Vagaro "About Me", in `src/data/about.ts`): senior hairstylist, independent freelancer, one-on-one appointments, men's and women's hair, known for balayage and highlights, also keratin, cuts and styling. Her bio says 18 years; the site keeps "15+" / "over 15 years" (developer, 2026-12-06). Reviews: 8 on Vagaro, 5.0 overall, copied word for word into `src/data/reviews.ts` (2026-12-06); the home page features one (picked by author in `reviewsSection`) and shows all the others in a carousel, so a new review is added in the data only (also update `reviewSummary`, Vagaro's own count).
- Current site, the starting point to replace: https://mysite.vagaro.com/hairbysalin/home. Reviews: https://mysite.vagaro.com/hairbysalin/reviews.
- **No Vagaro on the site (developer, 2026-12-07: in the end there will only be our site):** no link to Vagaro and no mention of it in visible text. The only exception is the "Book now" buttons (`site.bookingUrl`) until our own booking goes live (step 39). Reviews are linked on our own page (`/#reviews`), not on Vagaro. Vagaro stays the source of the data, noted in code comments only.
- **Source of truth for content (developer, 2026-12-05):** all data (services, prices, durations, reviews, hours, contact) comes from the current Vagaro site. What it showed on 2026-12-05, copied into `src/data/site.ts`: the intro paragraph, the tagline "Dedicated to Helping You Feel Your Best" and the line "Your journey to confidence, balance, and self-care starts here." On 2026-12-05 the services and reviews widget did not render for an automated browser. On 2026-12-06 Vagaro was back and a plain headless Chrome load worked: the full service menu (44 entries in 7 categories, prices, "Starting at" flags, descriptions) and the reviews were copied into `src/data/services.ts` and `src/data/reviews.ts`. That copy is the final data (developer, 2026-12-06): word for word, typos and the $0 products included; changes are made with Salin when the site is presented to her. Vagaro shows no durations, so `durationMinutes` stays `null` (sample durations by category in `src/data/booking.ts`, step 33), except Colour Correction: 15, Vagaro's free 15-minute consultation. The "About Me" page (https://mysite.vagaro.com/hairbysalin/about-me) gave the bio, the address and the hours, copied on 2026-12-06 into `src/data/about.ts`, `site.ts` and `hours.ts`; the bio keeps Vagaro's wording except the Canadian spelling "colour". Do not try to get around the site's bot protection.
- Prices: `{ amount, startingAt }` (Vagaro's "Starting at" is shown as "from $X"), `"consultation"` for Colour Correction (Vagaro: $0 and a free 15-minute consultation) and `"complimentary"` for the Complimentary Consultation (developer, 2026-12-06).
- Hours (Vagaro, 2026-12-06): Tuesday 10:00–19:00, Wednesday 9:00–17:00, Friday 9:00–18:00, Saturday 9:00–16:00, closed otherwise, in `src/data/hours.ts`. Live availability comes later with booking.
- Everything still marked `// TODO: placeholder` in `src/data/` is sample data or unconfirmed (the hero headline in `src/data/hero.ts`; in `src/data/bookingPage.ts`, the cancellation policy (step 34) and the confirmation wording (step 35); the email wording in `src/data/bookingEmails.ts` (step 36); in `src/data/booking.ts`, the sample duration of each service category, the slot step, the minimum notice and the booking window, step 33). The buffer between clients, 2 hours, is the developer's choice for now (2026-12-14). Do not render sample text in a way that reads as a real policy or price.
- Given or confirmed by the developer on 2026-12-05: phone (613) 863-6687, Instagram @hairbysalin. Confirmed on 2026-12-06: the announcement line "Kanata, Ontario · By appointment only".
- Photos (developer, 2026-12-06: Salin's photos on Vagaro are to be used): 6 work photos in the gallery, a 7th in the Services arch and her portrait in the About arch, from the Vagaro home and "About Me" pages, resized and re-saved without metadata in `public/images/`. Alt text describes only what is visible (no technique named); no captions until Salin gives them. Her "HS / Hair by Salin" logo is on Vagaro too, kept for the favicon and Open Graph image in step 27.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
