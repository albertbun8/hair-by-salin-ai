import Link from "next/link";
import { site } from "@/data/site";

const smallCaps = "text-xs uppercase tracking-[0.2em]";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

// Without a display class, so callers can pick one (e.g. `hidden md:inline-flex`).
const textLink = `min-h-11 min-w-11 items-center justify-center ${smallCaps} hover:text-gold ${focusRing}`;

export default function SiteHeader() {
  // The header sticks to the top (developer, 2026-12-06); the announcement
  // bar scrolls away. Its height (about 69px) sets `scroll-pt-18` on <html>
  // in layout.tsx and the `top` of the sticky Services arch.
  return (
    <>
      <div className="bg-band text-onband">
        {/* Slightly smaller on phones so the line fits on one row at 360px. */}
        <p className="mx-auto max-w-6xl px-6 py-2 text-center text-[0.6875rem] tracking-[0.15em] uppercase sm:text-xs sm:tracking-[0.2em]">
          {site.announcement}
        </p>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-bg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          {/* Phone and tablet get these links from the mobile menu (PLAN.md step 20). */}
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex gap-6">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={`inline-flex ${textLink}`}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <Link
            href="/"
            className={`inline-flex min-h-11 items-center font-serif text-2xl tracking-wide md:text-3xl ${focusRing}`}
          >
            {site.name}
          </Link>

          <div className="flex items-center gap-6 lg:justify-self-end">
            <a
              href={site.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden md:inline-flex ${textLink}`}
            >
              Instagram
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            {/* TODO: points to Vagaro until the /booking page exists (PLAN.md step 23). */}
            <a
              href={site.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-11 items-center bg-ink px-5 text-bg ${smallCaps} hover:bg-gold ${focusRing}`}
            >
              Book now
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </header>
    </>
  );
}
