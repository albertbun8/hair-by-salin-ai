export type Review = {
  quote: string;
  /** As Vagaro shows it (first name, last initial). */
  author: string;
  /** ISO date of the review, `null` when not known. */
  date: string | null;
  /** Vagaro's "Verified" badge (a booked client); `null` when not known. */
  verified: boolean | null;
};

// Hardcoded for now; they move to the database with our own booking
// (PLAN.md step 37b).
// Real reviews only, copied word for word from Salin's Vagaro site on
// 2026-12-06 (typos included; changes happen with Salin). Never add an
// invented review. Vagaro shows 8 reviews, 5.0 overall: the 7 with text on
// https://mysite.vagaro.com/hairbysalin/reviews, plus Alison K.'s from the
// home page https://mysite.vagaro.com/hairbysalin/home.
export const reviews: Review[] = [
  {
    quote:
      "Salin is an absolutely amazing hairdresser! She always takes the time to really listen to what I want and understands exactly the look I’m trying to achieve. Her highlights are beautiful and always turn out amazing! I also really appreciate her suggestions.. she is very knowledgeable, and I can always trust her recommendations because they suit my hair and style perfectly. I always leave her salon feeling happy and confident. I highly recommend Salin to anyone looking for a talented hairdresser who truly listens to her clients!",
    author: "sawsan D",
    date: "2026-08-27",
    verified: true,
  },
  {
    quote:
      "Salin has been colouring, cutting and styling my hair for many years and I have referred her to friends. She is THE expert in blondes and I always trust her to make my photo inspiration into a reality. Salin is truly exceptional at her job and provides the best experience to all her customers. I highly recommend booking your next appointment with Salin!",
    author: "Sarah B",
    date: "2026-07-02",
    verified: true,
  },
  {
    quote:
      "Salin is amazing at what she does! I was referred to her by a friend, and she absolutely did not disappoint. She listened to what I wanted and created a beautiful hair color that exceeded my expectations. I received so many compliments on my hair, and I couldn't be happier with the result. Highly recommend Selin to anyone looking for a talented and professional hairstylist!",
    author: "Dunali R",
    date: "2026-06-08",
    verified: true,
  },
  {
    quote:
      "Finding a true blonde specialist in Ottawa is no joke. After moving here 7.5 years ago and striking out at 4 or 5 of the city’s top salons, I finally found Salin! I’ve been a loyal client to her for over 6 years now. Salin is a master. I trust her implicitly, I just sit in her chair and let her work her magic. She always knows exactly what to do!",
    author: "Ashley C",
    date: "2026-05-20",
    verified: false,
  },
  {
    quote:
      "Salin is THE best at blondes. She always does an incredible job. She’s quick and efficient, but has a great eye for detail and knows exactly what she’s doing.",
    author: "Jennifer B",
    date: "2026-05-09",
    verified: true,
  },
  {
    quote:
      "Salin is a true hair professional who I highly recommend. I’ve always felt she cares deeply and goes the extra mile to ensure I’m happy with the end results. She never disappoints!",
    author: "Lynne S",
    date: "2026-05-08",
    verified: true,
  },
  {
    quote:
      "Salin a phenomenal hairstylist, she had listened to what I wanted and came out perfect.",
    author: "Narong T",
    date: "2026-04-21",
    verified: true,
  },
  {
    quote:
      "Exceptional service, exceeded all expectations! Highly recommended!",
    author: "Alison K.",
    date: null,
    // The home page shows neither the date nor the badge.
    verified: null,
  },
];

/** Overall rating and count shown on Vagaro (2026-12-06). */
export const reviewSummary = { rating: 5.0, count: 8 } as const;

// Home-page review section (PLAN.md step 17, developer 2026-12-06/07): one
// review featured, every other review in a carousel under it that moves on by
// itself, so a review added above shows up on its own. The featured review is
// picked by author, as Vagaro shows the name; `pickReview` fails the build if
// the name is wrong.
// When adding a review, also update `reviewSummary` and the count in the
// comment at the top of this file: Vagaro's total includes reviews without
// text, so it cannot be derived from the array.
export const reviewsSection = {
  title: "Reviews",
  featured: "Jennifer B",
  ratingLabel: "reviews",
  verifiedLabel: "Verified",
  carousel: {
    label: "More reviews",
    listLabel: "Reviews, scroll sideways",
    previous: "Previous reviews",
    next: "Next reviews",
    pause: "Pause the reviews",
    play: "Play the reviews",
    /** Seconds between automatic moves (developer, 2026-12-07). */
    intervalSeconds: 6,
  },
} as const;

export function pickReview(author: string): Review {
  const review = reviews.find((r) => r.author === author);
  if (!review) throw new Error(`No review by "${author}" in reviews.ts`);
  return review;
}
