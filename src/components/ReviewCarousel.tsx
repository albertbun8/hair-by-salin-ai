"use client";

import { useEffect, useRef, useState } from "react";
import ReviewAuthor from "@/components/ReviewAuthor";
import { reviewsSection, type Review } from "@/data/reviews";

const { carousel } = reviewsSection;

const arrowClass =
  "inline-flex min-h-11 min-w-11 items-center justify-center border border-line text-ink transition-opacity hover:border-gold aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:hover:border-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

// Native horizontal scroll with snap points (touch, trackpad, keyboard once
// the list has focus), plus previous / next buttons for a mouse. No autoplay.
// The buttons use aria-disabled, not disabled, so keyboard focus stays on them
// at either end.
export default function ReviewCarousel({ reviews }: { reviews: Review[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () => {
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
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    list.scrollBy({
      left: direction * list.clientWidth,
      behavior: reduce ? "auto" : "smooth",
    });
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={carousel.label}
      className="mt-14 text-left md:mt-20"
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
          className={arrowClass}
        >
          <svg
            aria-hidden="true"
            width="18"
            height="12"
            viewBox="0 0 18 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <path d="M17 6H1M6 1L1 6l5 5" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => canNext && scrollByPage(1)}
          aria-disabled={!canNext}
          aria-label={carousel.next}
          className={arrowClass}
        >
          <svg
            aria-hidden="true"
            width="18"
            height="12"
            viewBox="0 0 18 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <path d="M1 6h16M12 1l5 5-5 5" />
          </svg>
        </button>
      </div>
    </div>
  );
}
