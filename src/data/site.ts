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

  // From the Vagaro "About Me" page (2026-12-06), where it is public:
  // "471 Terry Fox Drive Kanata, Unit 60 Located in Visualize Hair Concept,
  // Ottawa, CA-ON K2T 0A3".
  address: {
    street: "471 Terry Fox Drive, Unit 60",
    venue: "Located in Visualize Hair Concept",
    locality: "Kanata",
    city: "Ottawa",
    region: "ON",
    postalCode: "K2T 0A3",
  },
  // Confirmed by the developer on 2026-12-06.
  announcement: "Kanata, Ontario · By appointment only",

  // The site links to Vagaro only for booking, until /booking exists (PLAN.md
  // step 23); no other link or mention of Vagaro (developer, 2026-12-07: in
  // the end there will only be this site).
  currentSiteUrl: "https://mysite.vagaro.com/hairbysalin/home",
  bookingUrl: "https://mysite.vagaro.com/hairbysalin/book-now",

  // Given by the developer on 2026-12-05.
  phone: "(613) 863-6687",
  phoneHref: "tel:+16138636687",

  // Confirmed by the developer on 2026-12-05.
  instagram: {
    handle: "@hairbysalin",
    url: "https://instagram.com/hairbysalin",
  },
  // Label of the header's booking button, also in the mobile menu.
  bookLabel: "Book now",
  // Screen-reader name of the menu button on phones and tablets.
  menuLabel: "Menu",

  // Header navigation. The anchors point to home-page sections built in
  // PLAN.md steps 14 to 18; until then they lead nowhere.
  nav: [
    { label: "Services", href: "/#services" },
    { label: "About", href: "/#about" },
    { label: "Gallery", href: "/#gallery" },
    { label: "Visit", href: "/#visit" },
  ],
} as const;
