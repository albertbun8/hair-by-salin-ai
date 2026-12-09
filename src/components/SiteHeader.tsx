import Link from "next/link";
import MobileMenu from "@/components/MobileMenu";
import ThemeToggle from "@/components/ThemeToggle";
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

      {/* Without JavaScript the open menu cannot close itself on a link, so
          the header stops sticking while it is open: a jump to a section then
          leaves the menu at the top of the page instead of over the section. */}
      <header className="sticky top-0 z-40 border-b border-line bg-bg noscript:has-open:relative">
        {/* Three columns at every width, so the name stays centred: the menu
            button (phone, tablet) or the links (desktop), the name, the actions. */}
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 py-3">
          <MobileMenu />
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

          <div className="flex items-center gap-6 justify-self-end">
            {/* Temporary, for Salin to compare the themes (PLAN.md step 20c). */}
            <ThemeToggle />
            <a
              href={site.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden lg:inline-flex ${textLink}`}
            >
              Instagram
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            {/* On phones it is in the menu: no room beside the centred name
                (developer, 2026-12-08). */}
            {/* TODO: points to Vagaro until our own booking goes live (PLAN.md step 39). */}
            <a
              href={site.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden md:inline-flex min-h-11 items-center whitespace-nowrap bg-ink px-5 text-bg ${smallCaps} hover:bg-gold ${focusRing}`}
            >
              {site.bookLabel}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </header>
    </>
  );
}
