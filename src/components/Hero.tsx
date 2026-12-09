import { Fragment } from "react";
import { hero } from "@/data/hero";
import { site } from "@/data/site";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";

export default function Hero() {
  return (
    <section className="bg-sand px-6 pt-20 pb-12 text-center md:pt-28 md:pb-16">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-medium tracking-[0.28em] text-gold uppercase">
          {hero.eyebrow}
        </p>

        <h1 className="mt-5 font-serif text-[clamp(2.75rem,8vw,5.75rem)] leading-[1.02] font-light tracking-[0.02em] text-hero-ink uppercase">
          {hero.headline.split("-").map((part, i) => (
            <Fragment key={i}>
              {/* Cormorant's hyphen is slanted and sits low next to capitals;
                  Jost's is straight and centred. */}
              {i > 0 && <span className="font-sans">-</span>}
              {part}
            </Fragment>
          ))}{" "}
          <br />
          <span className="text-gold normal-case italic">{hero.accent}</span>
        </h1>

        <p className="mx-auto mt-6 max-w-lg text-lg">{hero.intro}</p>

        {/* TODO: points to Vagaro until our own booking goes live (PLAN.md step 39). */}
        <a
          href={site.bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-9 inline-flex min-h-12 items-center bg-band px-8 text-xs font-normal tracking-[0.22em] text-onband uppercase hover:bg-ink hover:text-bg ${focusRing}`}
        >
          {hero.cta}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>

        {/* Jumps to the facts strip right below (FactsStrip, #facts). */}
        <div className="mt-14 md:mt-16">
          <a
            href="#facts"
            aria-label={hero.scrollLabel}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center text-gold ${focusRing}`}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="32"
              viewBox="0 0 18 32"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            >
              <path d="M9 2v27M2 22l7 7 7-7" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
