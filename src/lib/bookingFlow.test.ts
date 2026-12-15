import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { getServiceDuration } from "../data/booking.ts";
import type { OpeningHours } from "../data/hours.ts";
import {
  bookableCategories,
  bookingHref,
  type BookableService,
  findBookableService,
  formatDay,
  readParams,
  resolveStep,
} from "./bookingFlow.ts";

// Own hours and rules, as in availability.test.ts. 2027-01-05 is a Tuesday
// (UTC-5); `now` is Friday 1 January, 7:00 in Toronto.
const hours: OpeningHours[] = [
  { dayOfWeek: "Monday", hours: null },
  { dayOfWeek: "Tuesday", hours: { from: "10:00", to: "19:00" } },
  { dayOfWeek: "Wednesday", hours: null },
  { dayOfWeek: "Thursday", hours: null },
  { dayOfWeek: "Friday", hours: null },
  { dayOfWeek: "Saturday", hours: { from: "09:00", to: "16:00" } },
  { dayOfWeek: "Sunday", hours: null },
];
const rules = {
  timeZone: "America/Toronto",
  bufferMinutes: 120,
  slotStepMinutes: 30,
  minNoticeHours: 24,
  maxDaysAhead: 20,
};
// Own services too: a 60-minute cut, and an add-on not bookable alone.
const cut = "cut";
const services: Record<string, BookableService | null> = {
  [cut]: {
    service: {
      id: cut,
      name: "Cut",
      description: null,
      price: { amount: 50, startingAt: false },
      durationMinutes: 60,
    },
    category: { id: "cuts", name: "Cuts", services: [] },
    durationMinutes: 60,
  },
  addon: null,
};
const context = {
  findService: (id: string) => services[id] ?? null,
  bookings: [],
  blockedTimes: [],
  now: new Date("2027-01-01T12:00:00Z"),
  daysPerPage: 4,
  rules,
  hours,
};

describe("readParams", () => {
  test("keeps the first value of a repeated parameter", () => {
    assert.deepEqual(readParams({ service: [cut, "x"], date: "2027-01-05" }), {
      service: cut,
      date: "2027-01-05",
      time: undefined,
      page: undefined,
    });
  });
});

describe("bookable services", () => {
  test("lists only services that can be booked on their own", () => {
    const listed = bookableCategories().flatMap((c) => c.services);
    assert.ok(listed.length > 0);
    for (const service of listed) {
      assert.notEqual(getServiceDuration(service.id), null, service.id);
    }
    assert.ok(!listed.some((s) => s.id === "shampoo"));
    assert.ok(!listed.some((s) => s.id === "add-on-k18-to-any-services"));
  });

  test("finds a bookable service, not an add-on or an unknown id", () => {
    const real = "womens-cut-and-style";
    assert.equal(findBookableService(real)?.service.id, real);
    assert.equal(findBookableService("add-on-k18-to-any-services"), null);
    assert.equal(findBookableService("nope"), null);
  });
});

describe("resolveStep", () => {
  test("starts with the service", () => {
    assert.deepEqual(resolveStep({}, context), { step: "service" });
  });

  test("sends an unknown or add-on service back to the list", () => {
    for (const service of ["nope", "addon"]) {
      assert.deepEqual(resolveStep({ service }, context), {
        step: "service",
        notice: "unknownService",
      });
    }
  });

  test("lists the open days a page at a time", () => {
    // Open Tuesdays and Saturdays from 2 January (24 hours' notice) to
    // 21 January: 2, 5, 9, 12, 16, 19.
    const first = resolveStep({ service: cut }, context);
    assert.equal(first.step, "date");
    if (first.step !== "date") return;
    assert.deepEqual(
      first.days.map((d) => d.date),
      ["2027-01-02", "2027-01-05", "2027-01-09", "2027-01-12"],
    );
    assert.equal(first.pageCount, 2);

    const second = resolveStep({ service: cut, page: "2" }, context);
    assert.ok(second.step === "date");
    assert.deepEqual(
      second.days.map((d) => d.date),
      ["2027-01-16", "2027-01-19"],
    );
  });

  test("falls back to the first page for a bad page number", () => {
    for (const page of ["0", "3", "1.5", "abc"]) {
      const step = resolveStep({ service: cut, page }, context);
      assert.ok(step.step === "date" && step.page === 1, page);
    }
  });

  test("sends a closed, past, far or malformed day back to the days", () => {
    for (const date of ["2027-01-04", "2026-12-29", "2027-02-27", "Jan 5"]) {
      const step = resolveStep({ service: cut, date }, context);
      assert.ok(step.step === "date", date);
      assert.equal(step.notice, "dateUnavailable");
    }
  });

  test("lists the times of an open day", () => {
    const step = resolveStep({ service: cut, date: "2027-01-05" }, context);
    assert.ok(step.step === "time");
    assert.equal(step.slots.length, 17);
    assert.equal(step.notice, undefined);
  });

  test("goes to the details for a free time, in local time", () => {
    const step = resolveStep(
      { service: cut, date: "2027-01-05", time: "10:30" },
      context,
    );
    assert.ok(step.step === "details");
    assert.equal(step.startsAt.toISOString(), "2027-01-05T15:30:00.000Z");
  });

  test("sends a taken or off-grid time back to the times", () => {
    const booked = {
      ...context,
      bookings: [
        {
          startsAt: new Date("2027-01-05T15:30:00Z"),
          endsAt: new Date("2027-01-05T16:30:00Z"),
        },
      ],
    };
    for (const [time, ctx] of [
      ["10:30", booked],
      ["10:15", context],
      ["9:00", context],
    ] as const) {
      const step = resolveStep({ service: cut, date: "2027-01-05", time }, ctx);
      assert.ok(step.step === "time", time);
      assert.equal(step.notice, "timeUnavailable");
    }
  });
});

describe("links and labels", () => {
  test("builds links with only the choices made", () => {
    assert.equal(bookingHref({}), "/booking");
    assert.equal(
      bookingHref({ service: "a-b", date: "2027-01-05", time: "10:30" }),
      "/booking?service=a-b&date=2027-01-05&time=10%3A30",
    );
  });

  test("formats a day without shifting it", () => {
    assert.equal(formatDay("2027-01-05"), "Tuesday, January 5");
  });
});
