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
  phone: "(613) 863-6687",
  phoneHref: "tel:+16138636687",

  // Confirmed by the developer on 2026-12-05.
  instagram: {
    handle: "@hairbysalin",
    url: "https://instagram.com/hairbysalin",
  },
  // Header navigation. The anchors point to home-page sections built in
  // PLAN.md steps 14 to 18; until then they lead nowhere.
  nav: [
    { label: "Services", href: "/#services" },
    { label: "About", href: "/#about" },
    { label: "Gallery", href: "/#gallery" },
    { label: "Visit", href: "/#visit" },
  ],
} as const;
