"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { site } from "@/data/site";

const smallCaps = "text-xs uppercase tracking-[0.2em]";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

const menuLink = `flex min-h-12 items-center ${smallCaps} hover:text-gold ${focusRing}`;

// The menu for phones and tablets (below `lg:`, PLAN.md step 20).
// A <details> element, so it opens and closes without JavaScript too
// (developer, 2026-12-08); <summary> tells screen readers whether it is
// expanded. JavaScript only adds the closing: on a link, on Escape, on a
// tap outside, and when the window grows to the desktop layout.
function closeMenu(menu: HTMLDetailsElement | null, returnFocus = false) {
  if (!menu?.open) return;
  menu.open = false;
  if (returnFocus) menu.querySelector("summary")?.focus();
}

export default function MobileMenu() {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const close = (returnFocus = false) =>
    closeMenu(menuRef.current, returnFocus);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onPointerDown = (event: PointerEvent) => {
      const menu = menuRef.current;
      if (!menu?.contains(event.target as Node)) closeMenu(menu);
    };
    const onDesktop = () => {
      if (desktop.matches) closeMenu(menuRef.current);
    };
    document.addEventListener("pointerdown", onPointerDown);
    desktop.addEventListener("change", onDesktop);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      desktop.removeEventListener("change", onDesktop);
    };
  }, []);

  return (
    <details
      ref={menuRef}
      className="group justify-self-start lg:hidden"
      onKeyDown={(event) => {
        if (event.key === "Escape") close(true);
      }}
    >
      <summary
        className={`-ml-3 flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center [&::-webkit-details-marker]:hidden ${focusRing}`}
      >
        <span className="sr-only">{site.menuLabel}</span>
        {/* Three lines when closed, a cross when open (CSS only). */}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-6 group-open:hidden"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="hidden size-6 group-open:block"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </summary>

      {/* Positioned against the header, right under its border. Its height
          leaves room for the header and the announcement bar (6.5rem). */}
      <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-6.5rem)] overflow-y-auto border-y border-line bg-bg">
        <nav aria-label="Main" className="mx-auto max-w-6xl px-6 pt-2 pb-6">
          <ul>
            {site.nav.map((item) => (
              <li key={item.href} className="border-line not-first:border-t">
                <Link
                  href={item.href}
                  className={menuLink}
                  onClick={() => close()}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            {/* From `lg:` the header shows Instagram itself (room for the
                theme button on tablets, step 20c). */}
            <li className="border-t border-line">
              <a
                href={site.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className={menuLink}
                onClick={() => close()}
              >
                Instagram
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
          {/* On phones the header has no room for it (developer, 2026-12-08). */}
          {/* TODO: points to Vagaro until our own booking goes live (PLAN.md step 39). */}
          <a
            href={site.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-4 flex min-h-12 items-center justify-center bg-ink px-5 text-bg md:hidden ${smallCaps} hover:bg-gold ${focusRing}`}
            onClick={() => close()}
          >
            {site.bookLabel}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </nav>
      </div>
    </details>
  );
}
