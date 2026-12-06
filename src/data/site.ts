// Site-wide facts about Hair by Salin.
// Source of truth for real content: Salin's current site,
// https://mysite.vagaro.com/hairbysalin/home (AGENTS.md, "Content facts").

export const site = {
  name: "Hair by Salin",
  stylist: "Salin Han",
  location: "Kanata, Ontario",
  yearsExperience: 15,
  specialities: ["luxury colour", "blonding", "modern styling"],

  // Copy from the current Vagaro site (2026-12-05), word for word except the
  // brand's casing ("Hair by Salin") and Canadian spelling ("colour").
  intro:
    "Hair by Salin is a Kanata, Ontario-based hairstyling brand specializing in luxury hair colour, blonding services, and modern styling. Known for attention to detail and personalized artistry, Salin Han brings over 15 years of professional experience to every transformation.",
  tagline: "Dedicated to Helping You Feel Your Best",
  closingLine:
    "Your journey to confidence, balance, and self-care starts here.",

  addressNote:
    "Private studio in Kanata. The exact address is sent with your booking confirmation.",
  // TODO: placeholder. Wording from the approved design demo; confirm with Salin
  // that she works by appointment only.
  announcement: "Kanata, Ontario · By appointment only",

  currentSiteUrl: "https://mysite.vagaro.com/hairbysalin/home",
  bookingUrl: "https://mysite.vagaro.com/hairbysalin/book-now",
  reviewsUrl: "https://mysite.vagaro.com/hairbysalin/reviews",

  // Given by the developer on 2026-12-05.
  // TODO: confirm the area code (612 is Minneapolis; Kanata is 613 or 343).
  phone: "(612) 863-6687",
  phoneHref: "tel:+16128636687",

  // Confirmed by the developer on 2026-12-05.
  instagram: {
    handle: "@hairbysalin",
    url: "https://instagram.com/hairbysalin",
  },
} as const;
