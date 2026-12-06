export type Review = {
  quote: string;
  author: string;
};

// Real reviews only, copied from Salin's Vagaro site
// (https://mysite.vagaro.com/hairbysalin). Never add an invented review.
// TODO: add the other reviews from https://mysite.vagaro.com/hairbysalin/reviews.
export const reviews: Review[] = [
  {
    quote:
      "Exceptional service, exceeded all expectations! Highly recommended!",
    author: "Alison K.",
  },
];
