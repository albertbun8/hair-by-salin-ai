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
