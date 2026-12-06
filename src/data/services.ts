export type Service = {
  id: string;
  name: string;
  description: string;
  /** Starting price in CAD. `null` until Salin's real price is known: show "[PRICE]". */
  priceFrom: number | null;
  /** Typical duration. `null` until known. */
  durationMinutes: number | null;
};

// TODO: placeholder. Service names and descriptions are sample data from the
// hand-written twin repo. Replace them, with real prices and durations, from
// Salin's Vagaro services page (https://mysite.vagaro.com/hairbysalin/services).
// Prices and durations stay null until then, so nothing invented is shown as real.
export const services: Service[] = [
  {
    id: "balayage",
    name: "Balayage",
    description: "Hand-painted, soft grow-out blonde",
    priceFrom: null,
    durationMinutes: null,
  },
  {
    id: "full-highlights",
    name: "Full highlights",
    description: "Foiled brightness from root to end",
    priceFrom: null,
    durationMinutes: null,
  },
  {
    id: "partial-highlights",
    name: "Partial highlights",
    description: "Face-framing and crown dimension",
    priceFrom: null,
    durationMinutes: null,
  },
  {
    id: "blonde-refresh",
    name: "Blonde refresh",
    description: "Root lift and toner between big appointments",
    priceFrom: null,
    durationMinutes: null,
  },
  {
    id: "all-over-colour",
    name: "All-over colour",
    description: "Single-process colour and grey coverage",
    priceFrom: null,
    durationMinutes: null,
  },
  {
    id: "colour-correction",
    name: "Colour correction",
    description:
      "Fixing banding, brassiness or box dye, planned at a consultation",
    priceFrom: null,
    durationMinutes: null,
  },
  {
    id: "toner-gloss",
    name: "Toner and gloss",
    description: "Tone correction and shine",
    priceFrom: null,
    durationMinutes: null,
  },
  {
    id: "cut-style",
    name: "Cut and style",
    description: "A precision cut finished with a blowout",
    priceFrom: null,
    durationMinutes: null,
  },
  {
    id: "blowout",
    name: "Blowout",
    description: "Sleek and smooth or full and voluminous",
    priceFrom: null,
    durationMinutes: null,
  },
];

// TODO: placeholder wording, to confirm with Salin.
export const pricingNote =
  "Final pricing depends on hair length and density. A consultation is included with every colour service.";
