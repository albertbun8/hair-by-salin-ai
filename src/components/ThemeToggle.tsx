"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/data/site";

// Temporary (PLAN.md step 20c, developer 2026-12-08): lets Salin compare the
// light and dark themes. Once she picks one, the site uses it and this
// button goes. The first visit follows the device; a choice is kept in
// localStorage ("theme") and applied before paint by the script in layout.tsx.

type Theme = "light" | "dark";

const darkQuery = "(prefers-color-scheme: dark)";
const changeEvent = "themechange";

function currentTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return window.matchMedia(darkQuery).matches ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(darkQuery);
  media.addEventListener("change", onChange);
  window.addEventListener(changeEvent, onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener(changeEvent, onChange);
  };
}

function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Storage blocked: the choice lasts until the page is reloaded.
  }
  window.dispatchEvent(new Event(changeEvent));
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export default function ThemeToggle() {
  // null on the server: the theme is only known in the browser.
  const theme = useSyncExternalStore(subscribe, currentTheme, () => null);
  const dark = theme === "dark";

  return (
    // Hidden without JavaScript: the site then follows the device.
    <button
      type="button"
      aria-pressed={theme ? dark : undefined}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center hover:text-gold noscript:hidden ${focusRing}`}
    >
      <span className="sr-only">{site.darkThemeLabel}</span>
      {theme && (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {dark ? (
            // Sun: back to the light theme.
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
            </>
          ) : (
            // Moon: to the dark theme.
            <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
          )}
        </svg>
      )}
    </button>
  );
}
