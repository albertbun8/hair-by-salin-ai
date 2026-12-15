import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  bookingRules,
  getServiceDuration,
  sampleCategoryDurations,
} from "../data/booking.ts";
import { openingHours, type OpeningHours } from "../data/hours.ts";
import { serviceCategories } from "../data/services.ts";
import { getAvailableSlots, type SlotQuery } from "./availability.ts";

// Dates chosen in 2027: Tuesday 5 January is in standard time (UTC-5), the
// clocks go forward on Sunday 14 March and back on Sunday 7 November.
// The tests use their own hours and rules, so changing Salin's hours or the
// sample rules in src/data/ does not break them.

const hours: OpeningHours[] = [
  { dayOfWeek: "Monday", hours: null },
  { dayOfWeek: "Tuesday", hours: { from: "10:00", to: "19:00" } },
  { dayOfWeek: "Wednesday", hours: { from: "09:00", to: "17:00" } },
  { dayOfWeek: "Thursday", hours: null },
  { dayOfWeek: "Friday", hours: { from: "09:00", to: "18:00" } },
  { dayOfWeek: "Saturday", hours: { from: "09:00", to: "16:00" } },
  { dayOfWeek: "Sunday", hours: null },
];
const rules = {
  timeZone: "America/Toronto",
  bufferMinutes: 120,
  slotStepMinutes: 30,
  minNoticeHours: 24,
  maxDaysAhead: 60,
};

const at = (iso: string) => new Date(iso);
const range = (from: string, to: string) => ({
  startsAt: at(from),
  endsAt: at(to),
});
const iso = (slots: Date[]) => slots.map((d) => d.toISOString());

function slots(query: Partial<SlotQuery> & { date: string }) {
  return getAvailableSlots({
    durationMinutes: 60,
    bookings: [],
    blockedTimes: [],
    now: at("2027-01-01T12:00:00Z"),
    rules,
    hours,
    ...query,
  });
}

describe("getAvailableSlots", () => {
  test("offers nothing on a closed day", () => {
    assert.deepEqual(slots({ date: "2027-01-04" }), []);
  });

  test("offers every 30 minutes from opening until the service fits", () => {
    const result = iso(slots({ date: "2027-01-05" }));
    // 10:00 to 18:00 local (EST, UTC-5): 17 start times.
    assert.equal(result.length, 17);
    assert.equal(result[0], "2027-01-05T15:00:00.000Z");
    assert.equal(result.at(-1), "2027-01-05T23:00:00.000Z");
  });

  test("offers nothing when the service is longer than the day", () => {
    assert.deepEqual(slots({ date: "2027-01-05", durationMinutes: 600 }), []);
  });

  test("keeps the buffer free before and after a booking", () => {
    // Booked 13:00-14:00 local; buffer 2 hours on each side.
    const result = iso(
      slots({
        date: "2027-01-05",
        bookings: [range("2027-01-05T18:00:00Z", "2027-01-05T19:00:00Z")],
      }),
    );
    assert.deepEqual(result, [
      "2027-01-05T15:00:00.000Z", // 10:00-11:00, ends 2 hours before
      "2027-01-05T21:00:00.000Z", // 16:00, 2 hours after
      "2027-01-05T21:30:00.000Z",
      "2027-01-05T22:00:00.000Z",
      "2027-01-05T22:30:00.000Z",
      "2027-01-05T23:00:00.000Z", // ends at closing, no buffer after
    ]);
  });

  test("skips blocked time, with no buffer around it", () => {
    // Blocked 12:00-13:00 local.
    const result = iso(
      slots({
        date: "2027-01-05",
        blockedTimes: [range("2027-01-05T17:00:00Z", "2027-01-05T18:00:00Z")],
      }),
    );
    assert.ok(result.includes("2027-01-05T16:00:00.000Z")); // 11:00-12:00
    assert.ok(!result.includes("2027-01-05T16:30:00.000Z"));
    assert.ok(!result.includes("2027-01-05T17:30:00.000Z"));
    assert.ok(result.includes("2027-01-05T18:00:00.000Z")); // 13:00
  });

  test("a block covering the whole day leaves nothing", () => {
    const result = slots({
      date: "2027-01-05",
      blockedTimes: [range("2027-01-05T05:00:00Z", "2027-01-06T05:00:00Z")],
    });
    assert.deepEqual(result, []);
  });

  test("respects the minimum notice", () => {
    // Monday 15:00 local: with 24 hours' notice, Tuesday starts at 15:00.
    const result = iso(
      slots({ date: "2027-01-05", now: at("2027-01-04T20:00:00Z") }),
    );
    assert.equal(result[0], "2027-01-05T20:00:00.000Z");
    assert.equal(result.length, 7);
  });

  test("offers nothing in the past or beyond the booking window", () => {
    // Even with no notice, yesterday (a Tuesday) offers nothing.
    const noNotice = { ...rules, minNoticeHours: 0 };
    const now = at("2027-01-06T12:00:00Z");
    assert.deepEqual(slots({ date: "2027-01-05", now, rules: noNotice }), []);
    // 60 days after 1 January is Tuesday 2 March; 3 March is one too many.
    assert.ok(slots({ date: "2027-03-02" }).length > 0);
    assert.deepEqual(slots({ date: "2027-03-03" }), []);
  });

  test("counts the window in local days, not UTC days", () => {
    // 21:00 on 1 January in Toronto is already 2 January in UTC: 3 March
    // is 61 local days ahead (outside the window), though only 60 UTC days.
    const now = at("2027-01-02T02:00:00Z");
    assert.deepEqual(slots({ date: "2027-03-03", now }), []);
  });

  test("follows daylight saving time", () => {
    const now = at("2027-03-01T12:00:00Z");
    // After the March change: 10:00 EDT is 14:00 UTC.
    assert.equal(
      slots({ date: "2027-03-16", now })[0].toISOString(),
      "2027-03-16T14:00:00.000Z",
    );
    const autumn = at("2027-10-20T12:00:00Z");
    // Saturday before the November change: 9:00 EDT is 13:00 UTC.
    assert.equal(
      slots({ date: "2027-11-06", now: autumn })[0].toISOString(),
      "2027-11-06T13:00:00.000Z",
    );
    // Tuesday after it: 10:00 EST is 15:00 UTC.
    assert.equal(
      slots({ date: "2027-11-09", now: autumn })[0].toISOString(),
      "2027-11-09T15:00:00.000Z",
    );
  });

  test("handles hours that span the clock change itself", () => {
    // Open 1:00-4:00 on the March change night: only 2 real hours.
    const result = iso(
      slots({
        date: "2027-03-14",
        now: at("2027-03-01T12:00:00Z"),
        hours: [{ dayOfWeek: "Sunday", hours: { from: "01:00", to: "04:00" } }],
      }),
    );
    assert.deepEqual(result, [
      "2027-03-14T06:00:00.000Z", // 1:00 EST
      "2027-03-14T06:30:00.000Z",
      "2027-03-14T07:00:00.000Z", // 1:00 to 3:00 EDT
    ]);
  });

  test("uses the rules it is given", () => {
    const result = slots({
      date: "2027-01-05",
      rules: { ...rules, slotStepMinutes: 60 },
    });
    assert.equal(result.length, 9);
  });

  test("uses Salin's hours and the booking rules by default", () => {
    const query = {
      date: "2027-01-05",
      durationMinutes: 60,
      bookings: [],
      blockedTimes: [],
      now: at("2027-01-01T12:00:00Z"),
    };
    assert.deepEqual(
      getAvailableSlots(query),
      getAvailableSlots({ ...query, rules: bookingRules, hours: openingHours }),
    );
  });

  test("rejects a malformed date or duration", () => {
    assert.throws(() => slots({ date: "2027-02-30" }), RangeError);
    assert.throws(() => slots({ date: "5 January" }), RangeError);
    assert.throws(
      () => slots({ date: "2027-01-05", durationMinutes: 0 }),
      RangeError,
    );
  });
});

describe("getServiceDuration", () => {
  test("has a sample duration entry for every category, and no other", () => {
    assert.deepEqual(
      Object.keys(sampleCategoryDurations).sort(),
      serviceCategories.map((c) => c.id).sort(),
    );
  });

  test("uses the service's own duration, else its category's", () => {
    for (const category of serviceCategories) {
      for (const service of category.services) {
        assert.equal(
          getServiceDuration(service.id),
          service.durationMinutes ?? sampleCategoryDurations[category.id],
          service.id,
        );
      }
    }
  });

  test("books Colour Correction as its 15-minute consultation", () => {
    assert.equal(getServiceDuration("colour-correction"), 15);
  });

  test("returns null for add-ons, products and unknown ids", () => {
    assert.equal(getServiceDuration("add-on-k18-to-any-services"), null);
    assert.equal(getServiceDuration("shampoo"), null);
    assert.equal(getServiceDuration("no-such-service"), null);
  });
});
