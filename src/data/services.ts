// Salin's service menu, copied from her Vagaro services page on 2026-12-06:
// https://mysite.vagaro.com/hairbysalin/services. This is the source of truth
// (developer, 2026-12-06): names, prices and descriptions are word for word,
// including Vagaro's typos and odd descriptions; changes happen with Salin.
// Vagaro does not show durations, so they stay null (sample ones by category
// in booking.ts), except Colour Correction: its booking is Vagaro's free
// 15-minute consultation.

export type Price =
  /** In CAD. `startingAt` is Vagaro's "Starting at" (show "from $X"). */
  | { amount: number; startingAt: boolean }
  /** Priced after a consultation (Vagaro shows $0 and asks for one). */
  | "consultation"
  /** Free (Vagaro shows $0). */
  | "complimentary";

export type Service = {
  id: string;
  name: string;
  /** `null` when Vagaro shows none. */
  description: string | null;
  price: Price;
  /** Typical duration. `null` until known (Vagaro does not show it). */
  durationMinutes: number | null;
};

export type ServiceCategory = {
  id: string;
  name: string;
  services: Service[];
};

export const serviceCategories: ServiceCategory[] = [
  {
    id: "haircuts",
    name: "Haircuts",
    services: [
      {
        id: "womens-cut-and-style",
        name: "Women's Cut and Style",
        description:
          "Haircut designed to fit your individual style and preferences, includes blow dry and style.",
        price: { amount: 75, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "womens-cut-long-thick-and-style",
        name: "Women's Cut Long Thick and Style",
        description:
          "A customized haircut designed to fit your individual style and preferences, includes blow dry and style.",
        price: { amount: 82, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "girl-cut-5-12",
        name: "Girl Cut 5-12",
        description:
          "A customized haircut designed by your stylist to fit your individual style and preferences, includes professional blow dry and style.",
        price: { amount: 47, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "boys-cut-5-12",
        name: "Boy's Cut 5-12",
        description: null,
        price: { amount: 30, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "mens-haircut-and-shampoo",
        name: "Men's Haircut and shampoo",
        description: null,
        price: { amount: 40, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "mens-haircut",
        name: "Men’s Haircut",
        description: null,
        price: { amount: 35, startingAt: false },
        durationMinutes: null,
      },
    ],
  },
  {
    id: "hair-colour-and-other",
    name: "Hair Colour and Other",
    services: [
      {
        id: "colour-full-style",
        name: "Colour full + Style",
        description:
          "Single all-over colour from roots to ends for coverage plus haircut and finish.. Does Not include highlights or balayage.",
        price: { amount: 150, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "colour-full-and-cut",
        name: "Colour full and Cut",
        description:
          "Single all-over colour from roots to ends for coverage plus haircut and finish. Does NOT include highlights or balayage",
        price: { amount: 173, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "colour-roots-refresh-style",
        name: "Colour Roots Refresh + Style",
        description:
          "Covers regrowth at the roots only, then blow-dry/style. No highlights.",
        price: { amount: 130, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "colour-roots-refresh-cut",
        name: "Colour Roots Refresh + Cut",
        description:
          "Root regrowth colour plus haircut and finish. No highlights.",
        price: { amount: 156, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "colour-and-full-highlight-style",
        name: "Colour and Full Highlight + Style",
        description:
          "Base colour plus full highlights throughout with blow-dry/style.",
        price: { amount: 249, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "colour-full-highlight-cut",
        name: "Colour, Full Highlight + cut",
        description:
          "Base colour plus full highlights throughout, finished with haircut.",
        price: { amount: 279, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "full-highlight-style",
        name: "Full Highlight + Style",
        description: null,
        price: { amount: 230, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "full-highlight-cut",
        name: "Full Highlight + Cut",
        description: null,
        price: { amount: 259, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "balayage-traditional-cut",
        name: "Balayage Traditional + Cut",
        description:
          "Balayage with soft blended lightness for natural look, finished with cut + style",
        price: { amount: 269, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "balayage-traditional-style",
        name: "Balayage Traditional + Style",
        description:
          "Balayage with soft blended lightness for natural look, finished with styling.",
        price: { amount: 245, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "blonding-balayage-cut",
        name: "Blonding Balayage + Cut",
        description:
          "Heavier balayage for brighter blonde results, plus haircut and style",
        price: { amount: 297, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "bleach-and-tone-colour-all-over-cut",
        name: "Bleach and Tone colour all over + Cut",
        description: null,
        price: { amount: 218, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "bleach-and-tone-all-over-colour-style",
        name: "Bleach and Tone all over Colour + style",
        description: null,
        price: { amount: 195, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "colour-correction",
        name: "Colour Correction",
        description: "Need to book for a 15 min free consultation.",
        // Vagaro: "Starting at $0.00" with a free 15-minute consultation.
        price: "consultation",
        durationMinutes: 15,
      },
      {
        id: "colour-and-partial-highlight-style",
        name: "Colour and Partial Highlight + Style",
        description:
          "All over permanent or semi permanent colour with partial highlights covering approximately 1/2 of the head.",
        price: { amount: 235, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "colour-partial-highlight-haircut",
        name: "Colour, Partial Highlight + Haircut",
        description:
          "Base colour with subtle highlights , finished with a cut.",
        price: { amount: 255, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "colour-mini-highlight-style",
        name: "Colour + Mini Highlight + Style",
        description:
          "Base colour with subtle highlights, finished with a style.",
        price: { amount: 235, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "colour-mini-highlights-cut",
        name: "Colour + Mini Highlights + Cut",
        description:
          "Base colour with a small amount of highlights plus haircut.",
        price: { amount: 240, startingAt: true },
        durationMinutes: null,
      },
      {
        id: "partial-highlight-cut",
        name: "Partial Highlight +cut",
        description:
          "partial highlights covering approximately 1/2 of the head with customized style.",
        price: { amount: 198, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "partial-highlight-style",
        name: "Partial Highlight + Style",
        description:
          "partial highlights covering approximately 1/2 of the head with customized haircut and style.",
        price: { amount: 175, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "mini-highlight-cut",
        name: "Mini Highlight + Cut",
        description: "A few subtle highlights, finished haircuts and style",
        price: { amount: 169, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "mini-highlights-style",
        name: "Mini highlights + Style",
        description:
          "All over permanent or semi permanent colour with partial highlights covering approximately 1/2 of the head with customized haircut and style.",
        price: { amount: 150, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "toner-haircut",
        name: "Toner + Haircut",
        description: null,
        price: { amount: 115, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "toner-style",
        name: "Toner + style",
        description: null,
        price: { amount: 83, startingAt: false },
        durationMinutes: null,
      },
    ],
  },
  {
    id: "hair-care",
    name: "Hair Care",
    services: [
      {
        id: "add-a-glossing-treatment",
        name: "Add a Glossing Treatment",
        description: null,
        price: { amount: 40, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "add-on-moisture-or-protein-treatment-to-any-services",
        name: "Add on Moisture or Protein Treatment to any Services",
        description: null,
        price: { amount: 15, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "add-on-k18-to-any-services",
        name: "Add on K18 to any Services",
        description: null,
        price: { amount: 20, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "add-on-olaplex-to-colour-or-any-services",
        name: "Add on Olaplex to Colour or any Services",
        description: null,
        price: { amount: 40, startingAt: false },
        durationMinutes: null,
      },
    ],
  },
  {
    id: "hair-styling",
    name: "Hair Styling",
    services: [
      {
        id: "up-do-bridal",
        name: "Up Do Bridal",
        description: null,
        price: { amount: 175, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "up-do-formal",
        name: "Up Do Formal",
        description: null,
        price: { amount: 105, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "up-do-half",
        name: "Up Do Half",
        description: null,
        price: { amount: 85, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "wash-and-style",
        name: "Wash and Style",
        description:
          "A customized haircut for your afro designed by your stylist to fit your individual style and preferences.",
        price: { amount: 53, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "wash-and-style-long-thick-hair",
        name: "Wash and Style Long Thick Hair",
        description:
          "A customized haircut for your locs designed by your stylist to fit your individual style and preferences.",
        price: { amount: 60, startingAt: false },
        durationMinutes: null,
      },
    ],
  },
  {
    id: "consultation",
    name: "Consultation",
    services: [
      {
        id: "complimentary-consultation",
        name: "Complimentary Consultation",
        description: null,
        price: "complimentary",
        durationMinutes: null,
      },
    ],
  },
  {
    id: "products",
    name: "Products",
    services: [
      {
        id: "shampoo",
        name: "Shampoo",
        description: null,
        // Vagaro lists this product at $0.00.
        price: { amount: 0, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "conditioner",
        name: "Conditioner",
        description: null,
        // Vagaro lists this product at $0.00.
        price: { amount: 0, startingAt: false },
        durationMinutes: null,
      },
      {
        id: "clearance",
        name: "Clearance",
        description: null,
        // Vagaro lists this product at $0.00.
        price: { amount: 0, startingAt: false },
        durationMinutes: null,
      },
    ],
  },
  {
    id: "keratin-treatment",
    name: "Keratin Treatment",
    services: [
      {
        id: "keratin-smoothing-treatment",
        name: "Keratin Smoothing Treatment",
        description: "Keratin Smoothing Treatment starting at $395",
        price: { amount: 395, startingAt: false },
        durationMinutes: null,
      },
    ],
  },
];

/** Every service, in menu order. */
export const services: Service[] = serviceCategories.flatMap((c) => c.services);

/** Copy around the menu on the home page. */
export const servicesSection = {
  eyebrow: "The menu",
  title: "Services",
  // Salin's photo from her Vagaro home page (2026-12-06), as for the gallery.
  photo: {
    src: "/images/services.jpg",
    alt: "Long golden-blonde waves with lighter blonde strands, seen from the back",
  },
  cta: "Book a service",
  priceLabels: {
    from: "from",
    consultation: "Consultation",
    complimentary: "Complimentary",
  },
} as const;
