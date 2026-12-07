"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Wraps an exclusive <details> accordion. Opening a category closes the open
// one above it, which can push the clicked heading far above the screen; when
// that happens, scroll it back to just under the sticky header (the offset
// comes from `scroll-pt-18` on <html> and the details' scroll margin).
// Only for a category the visitor opened (click or keyboard on its summary):
// find-in-page also opens <details>, and must keep the found text in view.
export default function KeepOpenedInView({
  children,
}: {
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const lastSummary = useRef<Element | null>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    // A click on a summary (Enter and Space on it fire a click too).
    const onClick = (event: Event) => {
      lastSummary.current =
        event.target instanceof Element
          ? event.target.closest("summary")
          : null;
    };
    // `toggle` does not bubble: listen in the capture phase.
    const onToggle = (event: Event) => {
      const details = event.target;
      if (!(details instanceof HTMLDetailsElement) || !details.open) return;
      const opened = lastSummary.current?.parentElement === details;
      lastSummary.current = null;
      if (!opened) return;
      const headerBottom = parseFloat(
        getComputedStyle(document.documentElement).scrollPaddingTop || "0",
      );
      if (details.getBoundingClientRect().top >= headerBottom) return;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      details.scrollIntoView({
        block: "start",
        behavior: reduce ? "auto" : "smooth",
      });
    };
    container.addEventListener("click", onClick);
    container.addEventListener("toggle", onToggle, true);
    return () => {
      container.removeEventListener("click", onClick);
      container.removeEventListener("toggle", onToggle, true);
    };
  }, []);

  return <div ref={ref}>{children}</div>;
}
