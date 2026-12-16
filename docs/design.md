# Design reference

Two references, given by the developer on 2026-12-05. Follow both: the **layout** comes from the first, the **palette and typography** from the second.

- Starting point (the site to replace): https://mysite.vagaro.com/hairbysalin/home
- Approved by the developer on 2026-12-05. Live demo of the target page: https://claude.ai/artifact/KysNDLfamntR4diGiatj31 (has a dark-mode toggle in Tweaks)
- Earlier demo: https://claude.ai/artifact/6MAiHYPpD5V9yHiYiRGCYB

## 1. Layout: "Studio Luna" mockup

![Studio Luna layout](design/layout-reference.png)

Top to bottom:

1. **Announcement bar**: thin full-width band in the band colour, tiny uppercase letter-spaced text (we use "Kanata, Ontario · By appointment only").
2. **Header**: links on the left, the name centred in the serif, actions on the right (we use a theme button, Instagram and a dark "Book now" button). Thin bottom border. The header is sticky (developer, 2026-12-06): it stays at the top on `bg-bg` while the announcement bar scrolls away; anchors land below it through `scroll-pt-18` on `<html>`. The header is a three-column grid at every width, so the name is always centred. Below `lg:` the links are in a mobile menu (step 20): a menu button (three thin lines, a cross when open) on the left opens a panel right under the header, on `bg-bg`, with the section links separated by thin lines, then Instagram (in the header itself from `lg:`) and a full-width "Book now" below `md:` only. Below `md:` (phones) the header has no "Book now": there is no room for it beside the centred name, so it lives in the menu (developer, 2026-12-08). The menu is a `<details>` element, so it opens and closes without JavaScript too (developer, 2026-12-08); with JavaScript it also closes on a link, on Escape, on a tap outside and when the window grows to `lg:`. Without JavaScript it closes only with its button, so the header stops sticking while the menu is open (`noscript:has-open:relative`): a jump leaves the open menu at the top of the page, not over the section.
   - Temporary theme button (step 20c, developer 2026-12-08, until Salin chooses in step 28b): a thin moon (switch to dark) or sun (switch to light) icon, first in the right column at every width; on phones it is alone there. To make room on tablets, Instagram is in the menu below `lg:`. The site starts light, whatever the device (developer, 2026-12-11, step 20d); the choice is remembered.
3. **Hero**: full-width **marble** texture (cream with soft gold veins), centred uppercase serif headline in light weight, one filled button ("Book appointment"), a thin down arrow below.
4. **Services**: centred uppercase title. Left: a photo in an **arch** (rounded top) with a thin **offset outline** around it. Right: the service list, name on the left, price on the right, a thin rule under each row. A small outlined button centred below.
5. **About**: **full-width band** in the band colour. Arch photo with outline on the left, uppercase title + paragraphs + underlined uppercase link on the right, text in the light `onband` colour.
6. **Gallery**: centred uppercase title, three photos in a row with the **middle one taller**. Built with 6 of Salin's photos: two rows of three from `md:` (middle 3:4, sides square, centred), two columns on phone.
7. **Contact**: **full-width band** again. Left: title, short text, link, social icons. Right: form (first + last name side by side, email, message, light "Submit" button). A thin light rule, then the footer line inside the band. Built in step 18 as the **Visit band** (`VisitBand`, `#visit`): title, the real closing line from `site.ts` as intro, then three blocks over the full width (developer, 2026-12-07: no empty half): "Find us" (address + a "Get directions" Google Maps link) | the hours table (12-hour, "9:00 am – 5:00 pm", developer 2026-12-07; data stays 24-hour in `hours.ts`) | "Contact" (phone, Instagram as text links) and a cream "Book now" button. Three columns from `lg:`; on tablet two, with the hours on the right over two rows; stacked on phone. The contact form (step 19) is on its own row below, not in a right-hand column as in the mockup: "Send a message" and one line on the left, the form over two columns on the right (first and last name, email and an optional phone, message, cream "Send" button). The footer is `SiteFooter` in `layout.tsx` (so other pages get it too) on the same `bg-band` right under it, widened to `max-w-6xl`; the band's content keeps its padding inside `max-w-6xl` like the header, so all edges line up.

## 2. Palette and typography: current Hair by Salin draft

![Palette reference](design/palette-reference.png)

- Cream background, sand / wheat for blocks (and for an arch with no photo), warm gold accent, near-black ink for the "Book now" button in the header; the hero's "Book appointment" button is filled with the band gold, as in the demo.
- The hero headline uses a warmer brown, `hero-ink` (`#4a3a2c`, same as `ink` in dark mode), as in the demo. The hero sits on `sand` until the marble arrives (PLAN.md step 24).
- Cormorant Garamond for display, with an _italic gold_ accent phrase ("crafted by hand."); Jost for text.
- Small uppercase letter-spaced "eyebrow" labels in gold above titles ("Luxury colour & blonding", "The menu", "Meet your stylist").
- Elements kept from this draft that the Studio Luna mockup does not have: the **facts strip** (15+ / Blonding / One-on-one, with dividers), the service rows with a price on the right ("from $X" when Vagaro says "Starting at") and the description under the name when there is one, and the "Meet your stylist" bio block.

- Services come from Vagaro in 7 categories (`serviceCategories` in `src/data/services.ts`): the menu shows them by category, Products included (developer, 2026-12-06: keep everything Vagaro shows). Each category is a `<details>` sharing one `name`, so the browser keeps only one open (developer, 2026-12-07: all closed on load, opening one closes the other). When the category closing above pushes the opened heading off screen, a small client wrapper (`KeepOpenedInView`) scrolls it back under the sticky header. Products show "$0" as on Vagaro. No pricing note (the demo's was invented).
- Reviews (developer, 2026-12-06 and 07: one review featured, the others in a carousel, since more reviews will come): on `bg-alt` between the gallery and the Visit band, title, gold stars with "5.0 · 8 reviews", the featured review large in Cormorant italic under the gold quote mark (Jennifer B, "THE best at blondes", set by author in `reviewsSection`), then every other review of `src/data/reviews.ts` in a carousel (`ReviewCarousel`, the only client part): native horizontal scroll with snap, 1 card on phone (the next one peeks in), 2 from `md:`, 3 from `lg:`, previous / pause-play / next buttons below (the arrows disabled at each end). It moves on by itself every 6 seconds and goes back to the start after the last page (developer, 2026-12-07); it waits while hovered or focused and after any scroll, and is paused by default under `prefers-reduced-motion` (smooth scroll off too).
- Like the hyphen, Cormorant's "+" is small and sits low: in service names it is set in Jost.

Colour tokens are the ones in `AGENTS.md` (`@theme`, `light-dark()`).

## Merged section order

Announcement bar → Header → Hero (marble) → Facts strip → Services (arch left) → About (band) → Gallery (taller middle) → Reviews → Visit + contact form (band, footer inside) → end.

## Booking page (`/booking`, step 34)

Not linked and not indexed until step 39. Same header and footer as the home page; content in a centred `max-w-3xl` column on `bg-bg`: gold eyebrow "Online booking", uppercase serif title, then a numbered step indicator (Service · Day · Time · Your details; two by two on phones). The current step is in ink with a gold underline; the steps already passed are links back to them (step 34c, developer 2026-12-14), in ink with a thin `line` underline that turns gold on hover; the steps still to come are muted, not links. Below it, once a service is chosen, a summary of the choices between thin rules, each with an underlined "Change" link. Then the step:

- **Service**: the bookable services by category (gold uppercase category label), each row a link with the serif name and the price on the right, as in the menu.
- **Day** (step 34b, developer 2026-12-14: a calendar, easier to read by weekday): one month at a time, weeks from Sunday, in a centred `max-w-md` table. The month and year in the serif between thin gold arrows (previous / next month, only within the booking window). Weekday headers in small muted uppercase. Open days are gold-outlined squares (`font-medium`, a sand background on hover); other days stay in place, muted and faded, not clickable. Squares are at least 44px; on phone the cells have no gap. It opens on the month of the first open day.
- **Time**: outlined boxes with 12-hour times, 3 columns on phone, 4 from `sm:`, 6 from `md:`.
- **Your details**: first and last name, email, phone (two columns from `sm:`), an optional note, the sample cancellation policy in a `bg-alt` box labelled "Sample, to be confirmed", and an ink "Confirm booking" button like the header's "Book now".
- **Confirmation** (step 35, `?booked=<booking id>`, read from the database): once the booking is saved, the step indicator and summary give way to a `bg-alt` box with a thin `line` border: "You're booked" in the uppercase serif (it takes focus, so screen readers read it), "Your appointment is saved:", the service, day (with the year) and time as a two-column list with small muted uppercase labels, "To change or cancel it, please call" with the phone link, and an underlined "Back to the home page". The phone number never wraps. An unknown or cancelled booking id shows a short message with the phone number instead. The wording is a placeholder until Salin confirms it.

A message that sent the visitor back to a step (a day or time just taken) sits above it with a gold left rule.

## Notes

- Section titles are uppercase Cormorant light with wide letter-spacing (Studio Luna); the hero keeps the italic gold accent (palette draft).
- Accessibility: gold `#8b6a3e` on cream `#f6f1eb` is **4.42:1**, just under the 4.5:1 AA minimum for small text (same for `onband` text on the band). Decided by the developer on 2026-12-05: keep `#8b6a3e` as is; the contrast is accepted. Do not change the palette or flag this again in reviews. The hero eyebrow, gold on sand (3.61:1), is kept as in the demo for now (developer, 2026-12-06); re-check it on the marble in step 24.
- Numbers in Cormorant use lining figures (`lining-nums`): its default old-style figures make "15+" look smaller than the words next to it.
