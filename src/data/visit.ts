// The Visit band on the home page (PLAN.md step 18). Hours come from
// `hours.ts`, the address and contact details from `site.ts`.
import { site } from "@/data/site";

const { street, locality, city, region, postalCode } = site.address;

export const visit = {
  title: "Visit",
  // A real line from Salin's site (developer, 2026-12-07).
  intro: site.closingLine,
  addressTitle: "Find us",
  hoursTitle: "Hours",
  closed: "Closed",
  contactTitle: "Contact",
  book: site.bookLabel,
  directions: {
    label: "Get directions",
    // Google Maps URL search (no key needed); opens the app on phones.
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${street}, ${locality}, ${region} ${postalCode}`,
    )}`,
  },
  // Shown under the postal lines: "Kanata (Ottawa), ON K2T 0A3".
  cityLine: `${locality} (${city}), ${region} ${postalCode}`,
} as const;
