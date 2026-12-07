import { reviewsSection, type Review } from "@/data/reviews";

// Shared by the featured review and the carousel cards.
export default function ReviewAuthor({ review }: { review: Review }) {
  return (
    <figcaption className="mt-5 text-xs tracking-[0.24em] text-muted uppercase">
      {review.author}
      {review.verified && (
        <span className="tracking-[0.16em] normal-case">
          {" "}
          · {reviewsSection.verifiedLabel}
        </span>
      )}
    </figcaption>
  );
}
