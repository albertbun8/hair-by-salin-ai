import { serviceCategories } from "./services.ts";

// Rules for our own booking system (PLAN.md phase 2). Relative imports with a
// `.ts` extension, so `node --test` can load this file without a bundler.

export const bookingRules = {
  /** Salin's hours in `hours.ts` are local times in this zone. */
  timeZone: "America/Toronto",
  /**
   * Free time kept before and after every booking (developer, 2026-12-14:
   * 2 hours for now, adjusted later with Salin). The last booking of the day
   * may end at closing time: the buffer only separates two bookings.
   */
  bufferMinutes: 120,
  /** TODO: placeholder. Offered start times are this many minutes apart. */
  slotStepMinutes: 30,
  /** TODO: placeholder. No booking that starts sooner than this. */
  minNoticeHours: 24,
  /**
   * TODO: placeholder. Last bookable day, counted from today in local days:
   * up to and including day N (today is day 0).
   */
  maxDaysAhead: 60,
};

/**
 * TODO: placeholder. Sample durations by category, used until Salin gives
 * the duration of each service (`durationMinutes` in `services.ts`, which
 * wins when set). `null`: not bookable on its own (add-ons go with another
 * service, products are not appointments).
 */
export const sampleCategoryDurations: Record<string, number | null> = {
  haircuts: 60,
  "hair-colour-and-other": 180,
  "hair-care": null,
  "hair-styling": 60,
  consultation: 15,
  products: null,
  "keratin-treatment": 180,
};

/** Minutes a service takes, or `null` if it cannot be booked on its own. */
export function getServiceDuration(serviceId: string): number | null {
  for (const category of serviceCategories) {
    const service = category.services.find((s) => s.id === serviceId);
    if (service) {
      return (
        service.durationMinutes ?? sampleCategoryDurations[category.id] ?? null
      );
    }
  }
  return null;
}

/** Text of the booking flow on /booking (PLAN.md step 34). */
export const bookingPage = {
  title: "Book an appointment",
  eyebrow: "Online booking",
  /** Open days shown at a time (developer, 2026-12-15). */
  daysPerPage: 14,
  steps: {
    service: "Service",
    date: "Day",
    time: "Time",
    details: "Your details",
  },
  headings: {
    service: "Choose a service",
    date: "Choose a day",
    time: "Choose a time",
    details: "Your details",
  },
  change: "Change",
  earlierDays: "Earlier days",
  laterDays: "Later days",
  notices: {
    unknownService:
      "That service cannot be booked online. Please choose one below.",
    dateUnavailable: "That day is no longer available. Please choose another.",
    timeUnavailable: "That time is no longer available. Please choose another.",
  },
  noDays: "No times are open online at the moment. Please call",
  loadFailed: "Online booking is unavailable right now. Please call",
  policy: {
    title: "Cancellation policy",
    // TODO: placeholder. Sample text until Salin gives her policy (step 28);
    // shown with `label` so it never reads as a real rule.
    label: "Sample, to be confirmed",
    text: "Please give at least 24 hours' notice if you need to cancel or move your appointment.",
  },
  fields: {
    firstName: { label: "First name", autoComplete: "given-name" },
    lastName: { label: "Last name", autoComplete: "family-name" },
    email: { label: "Email", autoComplete: "email" },
    phone: { label: "Phone", autoComplete: "tel" },
    note: { label: "Note for Salin", optional: "(optional)" },
  },
  /** Shared by the browser checks (`maxLength`) and the server. */
  maxLength: {
    firstName: 100,
    lastName: 100,
    email: 254,
    phone: 30,
    note: 1000,
  },
  submit: "Confirm booking",
  sending: "Checking…",
  invalid: "Please check the fields marked below.",
  // Step 34: the flow is checked end to end but nothing is saved yet; step 35
  // saves the booking and replaces this message with a confirmation.
  notOpen:
    "Everything is in order, but online booking is not open yet: nothing was booked. To book this time, please call",
  unavailable: "Sorry, this time was just taken.",
  chooseAnother: "Choose another time",
  failed: "We could not check this time. Please call",
  errors: {
    required: "Please fill in this field.",
    email: "Please enter a valid email address.",
    phone: "Please enter a valid phone number.",
    tooLong: "This is too long.",
  },
} as const;

export type BookingField = keyof typeof bookingPage.fields;
