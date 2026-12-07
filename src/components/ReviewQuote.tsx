import { site } from "@/data/site";
import ReviewAuthor from "@/components/ReviewAuthor";
import ReviewCarousel from "@/components/ReviewCarousel";
import {
  pickReview,
  reviews,
  reviewSummary,
  reviewsSection,
} from "@/data/reviews";

export default function ReviewQuote() {
  const featured = pickReview(reviewsSection.featured);
  const others = reviews.filter((r) => r !== featured);

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="scroll-mt-4 bg-alt px-6 py-16 md:py-24"
    >
      <div className="mx-auto max-w-5xl text-center">
        <h2
          id="reviews-title"
          className="font-serif text-[clamp(2.125rem,5vw,3rem)] font-light tracking-[0.08em] uppercase"
        >
          {reviewsSection.title}
        </h2>

        <p className="mt-4 text-sm tracking-[0.12em] text-muted lining-nums">
          <span aria-hidden="true" className="mr-2 tracking-[0.2em] text-gold">
            ★★★★★
          </span>
          {reviewSummary.rating.toFixed(1)}
          <span className="sr-only"> out of 5</span> · {reviewSummary.count}{" "}
          {reviewsSection.ratingLabel}
        </p>

        <figure className="mx-auto mt-10 max-w-3xl md:mt-14">
          <svg
            aria-hidden="true"
            width="36"
            height="28"
            viewBox="0 0 36 28"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="mx-auto text-gold"
          >
            <path d="M14 2C6 6 2 12 2 19a7 7 0 1 0 7-7M34 2c-8 4-12 10-12 17a7 7 0 1 0 7-7" />
          </svg>
          <blockquote className="mt-6 font-serif text-[clamp(1.625rem,4vw,2.375rem)] leading-snug text-balance italic">
            <p>{featured.quote}</p>
          </blockquote>
          <ReviewAuthor review={featured} />
        </figure>

        <ReviewCarousel reviews={others} />

        <a
          href={site.reviewsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-12 inline-flex min-h-11 items-center text-xs tracking-[0.2em] text-gold uppercase underline underline-offset-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {reviewsSection.link.label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </section>
  );
}
