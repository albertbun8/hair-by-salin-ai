// Home page hero copy.
import { site } from "@/data/site";

export const hero = {
  eyebrow: "Luxury colour & blonding",
  // TODO: placeholder. Headline from the approved design demo, chosen by the
  // developer on 2026-12-06; to be confirmed by Salin.
  headline: "Lived-in blonde,",
  accent: "crafted by hand.",
  // Built only from facts in site.ts (specialities, location, stylist, years).
  intro: `Luxury colour, blonding and modern styling in Kanata by ${site.stylist}, with over ${site.yearsExperience} years of experience.`,
  cta: "Book appointment",
  scrollLabel: "Scroll to content",
} as const;
