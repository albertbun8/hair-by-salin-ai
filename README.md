# Hair by Salin (agent-built)

Website for Hair by Salin, a luxury colour and blonding stylist in Kanata, Ontario.

This repo builds the site **with AI coding agents**. A twin repo, [hair-by-salin](https://github.com/albertbun8/hair-by-salin), builds the same site by hand. The goal is to show how to work with agents properly: the developer gives direction, sets clear rules, checks the result and merges.

Starting point: Salin's current Vagaro page, https://mysite.vagaro.com/hairbysalin/home. The goal is a complete site of our own that replaces it, with our own booking system built in, hosted on Vercel with a custom domain.

## How it works

- `AGENTS.md`: the rules any agent follows (workflow, stack, design, conventions, what it must never do)
- `CLAUDE.md`: Claude Code setup (subagents, hooks, permissions)
- `PLAN.md`: the roadmap. One step = one branch = one pull request
- `docs/design.md`: the design references (layout, palette) and the approved demo
- `docs/ai-log.md`: what the agents did on each step and where the human had to step in

Agents plan, implement, verify (lint, build, visual check at 3 screen sizes) and get an independent review before opening a PR. Only the developer merges.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Vercel, Formspree, Postgres on Supabase with Drizzle ORM (for booking), Resend (booking emails). Our own booking system is planned (PLAN.md phase 2); until it goes live (step 39), "Book now" links to Vagaro.

## Status

Phase 0 (setup) done: scaffold, Claude Code hooks and permissions, subagents, `/step` skill and AI log, CI and a protected `main`. Phase 1 (showcase site) done: palette, fonts and metadata (step 7), content data in `src/data/` (step 8; real services, prices, reviews, bio, hours, address and photos from Vagaro since 2026-12-06), site footer (step 9), announcement bar and header (step 10), hero (step 11), facts strip (step 12), `ArchFrame` component (step 13), service menu (step 14), About band with Salin's bio, real hours and address from Vagaro (step 15), gallery with Salin's photos from Vagaro (step 16), reviews section with Salin's Vagaro reviews in a carousel (step 17), sticky header (step 20b, built with step 17), Visit band with the address, hours and contact (step 18); no link to Vagaro except booking. Contact form sent through Formspree (step 19); service categories open one at a time. Mobile menu for phones and tablets, working without JavaScript too (step 20). A temporary light/dark button so Salin can choose her theme (step 20c); the site starts light, whatever the device (step 20d). Live on Vercel at https://hairbysalin.vercel.app (first deployed 2026-12-08; contact form working in production since 2026-12-11; step 29a). Phase 2 (our own booking system instead of the Vagaro widget, developer, 2026-12-08) started: the database (Supabase Postgres, Drizzle schema and migrations, step 32), the availability logic with unit tests (step 33, sample service durations until Salin gives hers, 2-hour buffer between clients) and the booking flow on `/booking` with a calendar for the day and a step indicator that links back to the steps already passed, hidden until it goes live (steps 34, 34b and 34c), which saves bookings and shows a confirmation since step 35, and emails the client and Salin since step 36 (through Resend; clients receive them once a domain is verified). Next: reminder emails (step 36a). Design approved on 2026-12-05 (demo: https://claude.ai/artifact/KysNDLfamntR4diGiatj31). See `PLAN.md`.

## Local setup

`npm install`, then `npm run dev`. The contact form needs its Formspree endpoint: copy `.env.example` to `.env.local` and fill in `FORMSPREE_ENDPOINT`. Without it the site works, and the form answers that the message could not be sent and gives the phone number. The booking database needs `DATABASE_URL` (Supabase's Transaction pooler connection string, port 6543); the booking flow reads and saves bookings there. `npm run db:migrate` applies the migrations in `drizzle/` to it. Booking emails need `RESEND_API_KEY`, `EMAIL_FROM` and `BOOKING_NOTIFY_EMAIL` (see `AGENTS.md`, "Email"); without them bookings still save and the server logs that no email was sent.

## Deploys

Live site: https://hairbysalin.vercel.app (custom domain later). Vercel builds every pull request as a preview deploy, with its URL posted on the PR, and every merge into `main` to production. The contact form needs `FORMSPREE_ENDPOINT` in the Vercel project's environment variables too, ticked for Production and Preview (a preview's form sends real messages); after changing a variable, redeploy. `DATABASE_URL` is set there the same way; previews and production share one database for now, so a preview writes to the production database. The three email variables are set there the same way; a preview sends real emails.
