// The About band on the home page.
import { site } from "@/data/site";

export const about = {
  eyebrow: "Meet your stylist",
  title: "About",
  // Salin's bio from the Vagaro "About Me" page, copied on 2026-12-06
  // (https://mysite.vagaro.com/hairbysalin/about-me). Word for word except the
  // Canadian spelling "colour" (developer, 2026-12-06), split into the three
  // paragraphs the page runs together.
  bio: [
    "Meet Salin Han — a senior hairstylist with 18 years of professional experience and a true passion for helping clients look and feel their best. As an independent freelancer, Salin offers a personalized, one-on-one experience tailored to each individual’s style, hair type, and lifestyle.",
    "Specializing in both men’s and women’s hair, Salin is especially known for her expertise in balayage and highlights, creating beautifully blended, natural-looking colour. She also provides keratin treatments for smooth, healthy hair, along with precision cuts and styling that enhance each client’s unique features.",
    "With nearly two decades in the industry, Salin combines technical skill, creativity, and attention to detail to deliver consistently exceptional results. Whether you’re looking for a subtle refresh or a complete transformation, you’re in expert hands with Salin.",
  ],
  // From the Vagaro "About Me" page (2026-12-06), with the developer's OK.
  portrait: {
    src: "/images/salin-portrait.jpg",
    alt: `${site.stylist}, smiling, in the salon`,
  },
  link: { label: "Read her reviews", href: site.reviewsUrl },
} as const;
