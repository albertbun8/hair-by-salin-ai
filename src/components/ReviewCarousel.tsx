"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import ReviewAuthor from "@/components/ReviewAuthor";
import { reviewsSection, type Review } from "@/data/reviews";

const { carousel } = reviewsSection;
const intervalMs = carousel.intervalSeconds * 1000;

const buttonClass =
  "inline-flex min-h-11 min-w-11 items-center justify-center border border-line text-ink transition-opacity hover:border-gold aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:hover:border-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function scrollList(list: HTMLElement, left: number, instant: boolean) {
  list.scrollTo({ left, behavior: instant ? "auto" : "smooth" });
}

const icon = {
  width: 18,
  height: 12,
  viewBox: "0 0 18 12",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.2,
  "aria-hidden": true,
} as const;

// Native horizontal scroll with snap points (touch, trackpad, keyboard once
// the list has focus), previous / next buttons for a mouse, and an automatic
// move to the next page every few seconds (developer, 2026-12-07), back to
// the start after the last one.
// Accessibility (WCAG 2.2.2): a pause / play button; autoplay waits while a
// mouse is over the carousel or keyboard focus is in it, restarts its count
// after any scroll (a swipe included), and is off by default under
// prefers-reduced-motion. A tap or a mouse click does not hold it: touch
// emulates hover with no "leave", and a click would otherwise keep Play from
// doing anything.
// The arrows use aria-disabled, not disabled, so focus stays on them.
export default function ReviewCarousel({ reviews }: { reviews: Review[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const lastScroll = useRef(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  // null until the visitor presses pause / play.
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
  const playing = userPlaying ?? !reducedMotion;
  const moving = playing && !hovered && !focused;

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    lastScroll.current = Date.now();
    const update = () => {
      lastScroll.current = Date.now();
      setCanPrev(list.scrollLeft > 1);
      setCanNext(list.scrollLeft + list.clientWidth < list.scrollWidth - 1);
    };
    // The observer also fires once on observe, which sets the first state.
    const observer = new ResizeObserver(update);
    observer.observe(list);
    list.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, []);

  function scrollByPage(direction: 1 | -1) {
    const list = listRef.current;
    if (!list) return;
    scrollList(
      list,
      list.scrollLeft + direction * list.clientWidth,
      reducedMotion,
    );
  }

  useEffect(() => {
    if (!moving) return;
    // Restart the count when autoplay resumes.
    lastScroll.current = Date.now();
    // A short tick, so the delay counts from the last scroll of any kind.
    const timer = window.setInterval(() => {
      const list = listRef.current;
      if (!list || Date.now() - lastScroll.current < intervalMs) return;
      const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;
      scrollList(
        list,
        atEnd ? 0 : list.scrollLeft + list.clientWidth,
        reducedMotion,
      );
    }, 500);
    return () => window.clearInterval(timer);
  }, [moving, reducedMotion]);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={carousel.label}
      className="mt-14 text-left md:mt-20"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) setFocused(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
    >
      <ul
        ref={listRef}
        tabIndex={0}
        aria-label={carousel.listLabel}
        className="flex snap-x snap-mandatory gap-8 overflow-x-auto [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
      >
        {reviews.map((review, i) => (
          <li
            // Vagaro names are "First L": two clients may share one.
            key={`${review.author}-${review.date ?? i}`}
            className="shrink-0 basis-[85%] snap-start border-t border-line pt-6 md:basis-[calc((100%-2rem)/2)] lg:basis-[calc((100%-4rem)/3)]"
          >
            <figure>
              <blockquote className="leading-relaxed">
                <p>“{review.quote}”</p>
              </blockquote>
              <ReviewAuthor review={review} />
            </figure>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex justify-center gap-3">
        <button
          type="button"
          onClick={() => canPrev && scrollByPage(-1)}
          aria-disabled={!canPrev}
          aria-label={carousel.previous}
          className={buttonClass}
        >
          <svg {...icon}>
            <path d="M17 6H1M6 1L1 6l5 5" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => {
            // An explicit Play starts now, even with the mouse still here.
            if (!playing) setHovered(false);
            setUserPlaying(!playing);
          }}
          aria-label={playing ? carousel.pause : carousel.play}
          className={buttonClass}
        >
          {playing ? (
            <svg {...icon}>
              <path d="M7 1v10M11 1v10" />
            </svg>
          ) : (
            <svg {...icon}>
              <path d="M6 1l7 5-7 5z" />
            </svg>
          )}
        </button>
        <button
          type="button"
          onClick={() => canNext && scrollByPage(1)}
          aria-disabled={!canNext}
          aria-label={carousel.next}
          className={buttonClass}
        >
          <svg {...icon}>
            <path d="M1 6h16M12 1l5 5-5 5" />
          </svg>
        </button>
      </div>
    </div>
  );
}
