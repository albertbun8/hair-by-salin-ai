# Plan

One step = one branch = one PR, following the workflow in `AGENTS.md`. Tick a step once its PR is merged. Steps run in file order, not number order (the order changed on 2026-12-08). Keep this file current: add, split or reword steps as decisions change.

**Goal:** a complete site that replaces the current Vagaro page (https://mysite.vagaro.com/hairbysalin/home), with our own booking system built in (no Vagaro in the end), hosted on Vercel with a custom domain.

Design: see `docs/design.md` (approved demo: https://claude.ai/artifact/KysNDLfamntR4diGiatj31).

Booking strategy (decided 2026-12-03, changed 2026-12-08):

- First plan: a `/booking` page embedding Vagaro's widget (option A), our own system later (option B).
- **Now (developer, 2026-12-08):** option A is dropped. Salin leaves Vagaro (confirmed by the developer on 2026-12-08): our site becomes her only calendar once our own booking goes live, so no double bookings are possible. Until then every "Book now" button still points to Vagaro.
- Order (developer, 2026-12-08): deploy the showcase site first (phase 1, step 29a), then build the booking system (phase 2), then polish (phase 3).

# Phase 0: project and agent setup

- [x] 0. Folder, `AGENTS.md`, `CLAUDE.md`, `PLAN.md`, `README.md`, `.gitignore`, `git init` (prepared by hand on 2026-12-05)
- [x] 1. First commit and GitHub repo (`hair-by-salin-ai`), done by the developer
- [x] 2. Scaffold Next.js 16 (TypeScript, ESLint, Tailwind, `src/`, App Router, Turbopack). `create-next-app` refuses a folder that already has files: scaffold into a temp folder, then move the files in **without overwriting** our `AGENTS.md`, `CLAUDE.md`, `README.md` and `.gitignore` (merge the ignore rules). Add Prettier (default config). Clean the starter page.
- [x] 3. `.claude/settings.json`: permissions and hooks as described in `CLAUDE.md`. Test that the blocking hook actually blocks a push to `main`.
- [x] 4. Subagents in `.claude/agents/`: `nextjs-docs`, `code-reviewer`, `ui-checker`. Try each one once and adjust its prompt.
- [x] 5. `/step` skill in `.claude/skills/step/`, plus `docs/ai-log.md` with its header
- [x] 6. GitHub: PR template (`.github/pull_request_template.md`, from `AGENTS.md`), CI workflow running lint + build on every PR, branch protection on `main` (PR required, CI green)

# Phase 1: showcase site, then deploy

## Foundation

- [x] 7. Palette in `@theme` (`globals.css`), fonts (Cormorant Garamond + Jost via `next/font` in `layout.tsx`), title and description metadata
- [x] 8. Data files in `src/data/`: `site.ts`, `services.ts`, `hours.ts`, `gallery.ts`, `reviews.ts`, ported from `../salin_website/src/data/`, real copy from the Vagaro site, prices and durations `null` until the real ones are known. Fix on the way: `site.ts` needs `phone: "(613) 555-0142"` for display **and** `phoneHref: "tel:+16135550142"`. Keep the `TODO` placeholder markers.

## Components (mobile-first, then `md:` / `lg:`)

- [x] 9. `SiteFooter`: name + location, links (Book now, Reviews, Instagram, phone), copyright. External links open in a new tab with `rel="noopener noreferrer"`; wrapping nav needs vertical gap.
- [x] 10. `SiteHeader`: announcement bar ("Kanata, Ontario · By appointment only") + static header (links, centred name, Book now)
- [x] 11. `Hero`: sand background, uppercase headline with italic gold accent, one button + down arrow (the marble comes later). Replaces the placeholder `page.tsx` from step 7; its strings move to `src/data/`
- [x] 12. `FactsStrip`: 3 columns with dividers
- [x] 13. `ArchFrame`: reusable arch with offset outline (Tailwind utilities, no custom CSS: `rounded-t-full`, `aspect-[3/4]`, an absolute outline), `light` and `band` tones, checked on a throwaway preview page until step 14 uses it
- [x] 14. `ServiceMenu`: render by category from `serviceCategories` in `services.ts` (44 real services in 7 categories from Vagaro, Products included), "from $X" for `startingAt`, arch on the left (sticky on desktop)
- [x] 15. `AboutBand`: gold band, arch + Salin's real bio from the Vagaro "About Me" page (plus the real hours and address from that page)
- [x] 16. `GalleryGrid`: 6 of Salin's photos from her Vagaro home page in `public/images/gallery/01.jpg`–`06.jpg`, `next/image` with `fill`, taller middle column, 2 columns on phone, no captions yet; also her portrait in the About arch and a 7th photo in the Services arch
- [x] 17. `ReviewQuote`: the real Vagaro reviews from `reviews.ts` (8, 5.0 overall); one featured, the others in a carousel that moves on by itself (developer, 2026-12-06/07)
- [x] 18. `VisitBand`: hours from `hours.ts`, the address from `site.ts`, contact info, Book button, with the footer inside the band (adjust `SiteFooter` from step 9; widen it to `max-w-6xl` so its edges line up with the header, decided 2026-12-06), plus a "Get directions" Google Maps link; Vagaro links outside booking removed in the same PR (developer, 2026-12-07)
- [x] 19. `ContactForm`: `'use client'` with `useActionState` and a Server Action (uncontrolled inputs, as the Next.js forms guide recommends, so it works without JavaScript), validation in the browser and on the server, Formspree (endpoint in the server-only env var `FORMSPREE_ENDPOINT`, see `.env.example`; messages go to the developer's address for now, Salin's later, set in Formspree). Fields: first and last name, email, optional phone, message. In the Visit band on its own row under the three info columns (developer, 2026-12-07). Also in this PR: service categories all closed on load, one open at a time (developer, 2026-12-07)
- [x] 20. Mobile menu below `lg:`: a `<details>` element (developer, 2026-12-08: it must work without JavaScript; its `<summary>` reports open/closed to screen readers, no `aria-expanded` needed), a panel dropping under the sticky header (developer, 2026-12-08), and a small `'use client'` part that closes it on a link, on Escape (focus back on the button), on a tap outside and when the window grows to `lg:`. Without JavaScript the header stops sticking while the menu is open, so a jump does not leave the panel over the section. The menu button goes on the left of the header so the name is centred on phone and tablet too (from `lg:` it already is); below `md:` "Book now" moves into the menu (developer, 2026-12-08)
- [x] 20b. Sticky header (developer, 2026-12-06): the header stays at the top while scrolling (the announcement bar may scroll away). Adjust what depends on it: the `scroll-mt` of every section so anchor jumps land below the header, and the `top` of the sticky Services arch. Built early, in the same PR as step 17 (developer, 2026-12-07): `scroll-pt-18` on `<html>` (header about 69px), on top of the sections' `scroll-mt-4`, Services arch at `lg:top-26`; re-checked in step 20: the header stays 69px at 360 / 768 / 1280 (the menu button replaced the phone "Book now", both 44px) and anchors from the menu land 88px from the top, below it.
- [x] 20c. Temporary theme button (developer, 2026-12-08: to show Salin both themes and let her choose): a sun/moon toggle in the header's right column at every width (`ThemeToggle`, `aria-pressed`, hidden without JavaScript). The first visit follows the device (light whatever the device since step 20d); a choice is kept in `localStorage` and applied before paint by an inline script in `layout.tsx` (`data-theme` on `<html>` sets `color-scheme`, which `light-dark()` follows). Instagram moves into the mobile menu below `lg:` to make room on tablets. Removed in step 28b.
- [x] 20d. Light theme by default (developer, 2026-12-11): the first visit is light whatever the device (`color-scheme: light` on `:root`), instead of following it; the step 20c button still switches to dark and remembers the choice. The screenshot script stores `theme=dark` for its dark shots.

## Booking with the Vagaro widget (dropped)

Dropped by the developer on 2026-12-08: we build our own booking system instead (phase 2).

- ~~21. Get the Vagaro booking widget embed code~~
- ~~22. `app/booking/page.tsx` embedding the Vagaro widget~~
- ~~23. Point every "Book now" button to `/booking`~~ (now part of step 39)

## Deploy

- [x] 29a. Deploy to Vercel. First the developer creates the Vercel project from this repo and sets `FORMSPREE_ENDPOINT` there (developer task; Vercel's GitHub integration then deploys every PR as a preview and `main` to production). Then the agent's PR: check the production URL (pages, contact form sending, no console errors) and a preview deploy on that PR, and record the live URL and how deploys work in `README.md` and `AGENTS.md` ("Hosting"). Ticked when that PR is merged. "Book now" still points to Vagaro.

# Phase 2: our own booking system

Decided by the developer on 2026-12-08 (was step 31): our site is the single calendar, Salin leaves Vagaro; no deposit for now (Stripe stays optional, step 38); the cancellation policy is sample text marked `// TODO: placeholder` until Salin gives hers (shown in the booking flow, step 34).

- [x] 32. Database: Postgres on Supabase with Drizzle (developer, 2026-12-11), schema for clients, bookings and blocked times (services and working hours stay in `src/data/`; a booking keeps the service's id, name and price), overlap of confirmed bookings refused by the database, row level security on with no policy, migrations committed in `drizzle/` and applied once the developer has set `DATABASE_URL`
- [x] 33. Availability logic, with unit tests: working hours (`hours.ts`), service durations, buffers, blocked days. Buffer between clients: 2 hours for now (developer, 2026-12-14; adjusted later with Salin). Built on sample values (developer, 2026-12-14) until Salin gives the duration of each service (Vagaro shows none): a duration per category, add-ons and products not bookable alone, a slot every 30 minutes, 24 hours' notice, up to 60 days ahead, all in `src/data/booking.ts` (Colour Correction is Vagaro's 15-minute consultation). The real values come in step 28.
- [x] 34. Multi-step booking flow on `/booking`: service → day → time → contact details → confirmation. Decided by the developer on 2026-12-14: one step per URL, rendered on the server so it works without JavaScript; 14 open days at a time (a calendar since step 34b); the cancellation policy shown as sample text, labelled "Sample, to be confirmed"; "Confirm booking" validates and re-checks the time but saves nothing yet (it tells the visitor online booking is not open). The page is not linked and is `noindex` until step 39.
- [x] 34b. Day step as a calendar (developer, 2026-12-14: easier to find your way by weekday): a month grid on `/booking` replacing the list of 14 open days, open days as links, other days shown but not clickable, previous / next month within the booking window.
- [x] 34c. Clickable step indicator on `/booking` (developer, 2026-12-14): a step already passed ("1. Service", "2. Day", "3. Time") is a link back to it, keeping the choices made before it; the current and later steps are not links.
- [x] 35. Server side: make `requestBooking` (`src/app/actions/booking.ts`, validation already there since step 34) save the booking and show a confirmation instead of the "not open yet" message; prevent double booking (test it). The database already refuses overlapping confirmed bookings (step 32); the buffer and blocked times are checked in a locked transaction (step 33 keeps the buffer out of `ends_at`: `getAvailableSlots` applies it), and a returning client is found by email, case ignored. Decided by the developer on 2026-12-15: tested on PGlite (an in-memory Postgres, devDependency) with our migrations; a returning client's stored name and phone are kept; saving starts now, the page still hidden and without emails (step 36); the confirmation wording is a placeholder.
- [ ] 36. Confirmation emails (developer, 2026-12-17: Resend through plain `fetch`, no SDK; reminders split into 36a): once a booking is saved, a plain-text confirmation to the client (service, day, time, address, phone to change or cancel; no cancellation policy while it is sample text) and a notice to `BOOKING_NOTIFY_EMAIL` (the developer's address for now, Salin's later) with the client's details. A failed email is logged and never undoes the booking. Wording is a placeholder (step 28). Clients only receive emails once a domain is verified in Resend (after step 29b); until then Resend delivers to its account owner only.
- [ ] 36a. Reminder emails: a daily Vercel Cron job (once a day on the Hobby plan, protected by `CRON_SECRET`) emails the clients booked for the next day, with a `reminder_sent_at` column (migration, applied by the developer) so nobody gets two.
- [ ] 36b. Contact messages in our own backend (developer, 2026-12-07): the Server Action from step 19 stores each message in the database and emails it with the same library as the booking emails (step 36), instead of Formspree; messages listed in the admin page; spam protection becomes ours: a per-visitor limit kept in the database and a bot check (e.g. Cloudflare Turnstile). Then remove Formspree and `FORMSPREE_ENDPOINT`.
- [ ] 37. Admin page for Salin: view, move and cancel bookings, block time (with authentication). Salin also enters and edits her own availability there (developer, 2026-12-14), stored in the database instead of `src/data/hours.ts` (`getAvailableSlots` already takes the hours as a parameter); holidays and days off are blocked by her there, so the code keeps no holiday list. To decide when planning the step: weekly hours with exceptions, or availability entered date by date; and whether the home page's Visit band shows the same hours.
- [ ] 37b. Reviews from the database instead of `src/data/reviews.ts` (developer, 2026-12-07: not hardcoded, set up with our own booking): a `reviews` table (with the Vagaro reviews imported word for word), a way for a client to leave one after a booking (link in the follow-up email), moderation in Salin's admin page (approve, hide, pick the featured one), the rating and count computed from the table. The carousel already shows every review it is given.
- [ ] 38. Optional: Stripe deposits
- [ ] 39. Go live: every "Book now" button (`site.bookingUrl`) points to `/booking`; Salin's upcoming appointments in Vagaro are moved into our database (the developer with Salin); Salin stops taking bookings on Vagaro; protect `/booking` from abuse like the contact form (step 36b: a per-visitor limit and a bot check), since each booking emails whatever address was typed; decide whether previews get their own database (they share production's since step 32, developer OK on 2026-12-14); then `bookingUrl`, the last link to Vagaro, is removed, with `currentSiteUrl` (unused, kept as a source note until then).

# Phase 3: polish

- [ ] 24. Marble hero background (SVG or image); re-check the gold eyebrow contrast on it (3.61:1 on sand, kept for now)
- [ ] 25. One motion: hero fade-in, off under `prefers-reduced-motion`
- [ ] 26. Full check at 360px, 768px and 1280px, plus dark mode, plus a Lighthouse run (accessibility and performance)
- [ ] 27. SEO: `metadata`, Open Graph image, local business JSON-LD; favicon and Open Graph from Salin's "HS / Hair by Salin" logo on Vagaro (developer, 2026-12-06: later, not before)
- [ ] 28. Replace the remaining placeholders with Salin's real content: gallery captions if Salin gives them, the hero headline, the cancellation policy (step 31), the booking confirmation's wording (step 35), the booking emails' wording (step 36), the duration of each service and the booking rules in `src/data/booking.ts` (sample values since step 33). (Services, prices, reviews, bio, hours, address and photos from Vagaro are already in, since 2026-12-06.)
- [ ] 28b. Salin picks light or dark (developer task: show her both with the step 20c button). Then the site uses her theme only (`color-scheme` set to it, the other `light-dark()` values removed or kept as decided then), and the theme button, its script and `darkThemeLabel` are removed.
- [ ] 29b. Custom domain, once the developer has bought one (developer task first), then point Vercel to it.
- [ ] 30. Write-up in `README.md`: how the agents were used, what worked, what needed the human, comparison with the hand-written repo (from `docs/ai-log.md`)
