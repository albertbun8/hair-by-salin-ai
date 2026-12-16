import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { getServiceDuration } from "../data/booking.ts";
import type { OpeningHours } from "../data/hours.ts";
import {
  bookableCategories,
  bookingHref,
  type BookableService,
  findBookableService,
  addMonths,
  calendarWeeks,
  formatDay,
  readParams,
  resolveConfirmation,
  resolveStep,
  stepLinks,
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
  rules,
  hours,
};

describe("readParams", () => {
  test("keeps the first value of a repeated parameter", () => {
    assert.deepEqual(readParams({ service: [cut, "x"], date: "2027-01-05" }), {
      service: cut,
      date: "2027-01-05",
      time: undefined,
      month: undefined,
      booked: undefined,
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

  test("shows the month of the first open day, open days marked", () => {
    // Open Tuesdays and Saturdays from 2 January (24 hours' notice) to
    // 21 January: 2, 5, 9, 12, 16, 19.
    const step = resolveStep({ service: cut }, context);
    assert.ok(step.step === "date");
    assert.equal(step.month, "2027-01");
    assert.equal(step.anyOpen, true);
    const open = step.weeks
      .flat()
      .filter((d) => d?.open)
      .map((d) => d?.date);
    assert.deepEqual(open, [
      "2027-01-02",
      "2027-01-05",
      "2027-01-09",
      "2027-01-12",
      "2027-01-16",
      "2027-01-19",
    ]);
    // The window stays in January: no other month to go to.
    assert.equal(step.previousMonth, null);
    assert.equal(step.nextMonth, null);
  });

  test("moves between the months the window touches", () => {
    const longer = { ...context, rules: { ...rules, maxDaysAhead: 40 } };
    const january = resolveStep({ service: cut }, longer);
    assert.ok(january.step === "date");
    assert.equal(january.nextMonth, "2027-02");
    const february = resolveStep({ service: cut, month: "2027-02" }, longer);
    assert.ok(february.step === "date");
    assert.equal(february.month, "2027-02");
    assert.equal(february.previousMonth, "2027-01");
    assert.equal(february.nextMonth, null);
    // 10 February is the last day of the window: the 13th is not open.
    const open = february.weeks.flat().filter((d) => d?.open);
    assert.deepEqual(
      open.map((d) => d?.date),
      ["2027-02-02", "2027-02-06", "2027-02-09"],
    );
  });

  test("starts on the first open day's month when today's has none", () => {
    // Wednesday 30 December: no Tuesday or Saturday left in December, so
    // the first open day is Saturday 2 January.
    const step = resolveStep(
      { service: cut },
      { ...context, now: new Date("2026-12-30T12:00:00Z") },
    );
    assert.ok(step.step === "date");
    assert.equal(step.month, "2027-01");
    assert.equal(step.previousMonth, "2026-12");
  });

  test("ignores a month outside the window or malformed", () => {
    for (const month of ["2026-12", "2027-02", "2027-1", "abc", "2027-13"]) {
      const step = resolveStep({ service: cut, month }, context);
      assert.ok(step.step === "date" && step.month === "2027-01", month);
    }
  });

  test("refuses months that do not exist, across a year boundary", () => {
    // From 14 December, a 60-day window runs to February: "2026-13" and
    // "2027-00" sort inside it as text.
    const winter = {
      ...context,
      now: new Date("2026-12-14T17:00:00Z"),
      rules: { ...rules, maxDaysAhead: 60 },
    };
    for (const month of ["2026-13", "2026-99", "2027-00"]) {
      const step = resolveStep({ service: cut, month }, winter);
      assert.ok(step.step === "date" && step.month === "2026-12", month);
    }
  });

  test("counts today in Toronto, not in UTC", () => {
    // 22:00 on 31 December in Toronto is already 1 January in UTC: December
    // is still in the window, so January has a previous month.
    const step = resolveStep(
      { service: cut },
      { ...context, now: new Date("2027-01-01T03:00:00Z") },
    );
    assert.ok(step.step === "date");
    assert.equal(step.month, "2027-01");
    assert.equal(step.previousMonth, "2026-12");
  });

  test("says when no day is open", () => {
    const step = resolveStep(
      { service: cut },
      { ...context, hours: [{ dayOfWeek: "Monday", hours: null }] },
    );
    assert.ok(step.step === "date");
    assert.equal(step.anyOpen, false);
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

describe("calendar", () => {
  test("lays a month out in weeks from Sunday", () => {
    // January 2027 starts on a Friday and has 31 days.
    const weeks = calendarWeeks("2027-01", new Set(["2027-01-05"]));
    assert.equal(weeks.length, 6);
    assert.ok(weeks.every((w) => w.length === 7));
    assert.deepEqual(weeks[0].slice(0, 5), [null, null, null, null, null]);
    assert.deepEqual(weeks[0][5], { date: "2027-01-01", open: false });
    assert.deepEqual(weeks[1][2], { date: "2027-01-05", open: true });
    assert.deepEqual(weeks[5][0], { date: "2027-01-31", open: false });
    assert.equal(weeks[5][1], null);
  });

  test("starts a month that begins on Sunday in the first column", () => {
    // August 2027 starts on a Sunday; February 2027 has 28 days.
    assert.equal(calendarWeeks("2027-08", new Set())[0][0]?.date, "2027-08-01");
    assert.equal(
      calendarWeeks("2027-02", new Set()).flat().filter(Boolean).length,
      28,
    );
  });

  test("adds months across years", () => {
    assert.equal(addMonths("2026-12", 1), "2027-01");
    assert.equal(addMonths("2027-01", -1), "2026-12");
  });
});

describe("stepLinks", () => {
  const at = (params: Parameters<typeof resolveStep>[0]) =>
    stepLinks(resolveStep(params, context));

  test("links nothing on the first step", () => {
    assert.deepEqual(at({}), {
      service: null,
      date: null,
      time: null,
      details: null,
    });
  });

  test("links only the steps already passed, keeping earlier choices", () => {
    assert.deepEqual(at({ service: cut }), {
      service: "/booking",
      date: null,
      time: null,
      details: null,
    });
    assert.deepEqual(at({ service: cut, date: "2027-01-05" }), {
      service: "/booking",
      date: "/booking?service=cut&month=2027-01",
      time: null,
      details: null,
    });
    assert.deepEqual(at({ service: cut, date: "2027-01-05", time: "10:30" }), {
      service: "/booking",
      date: "/booking?service=cut&month=2027-01",
      time: "/booking?service=cut&date=2027-01-05",
      details: null,
    });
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

describe("resolveConfirmation", () => {
  const find = context.findService;
  const booked = {
    service: cut,
    date: "2027-01-05",
    time: "10:30",
    booked: "1",
  };

  test("reads the confirmation from the URL the Server Action redirects to", () => {
    const href = bookingHref(booked);
    assert.equal(
      href,
      "/booking?service=cut&date=2027-01-05&time=10%3A30&booked=1",
    );
    const params = readParams(
      Object.fromEntries(new URL(href, "https://x.test").searchParams),
    );
    const confirmation = resolveConfirmation(params, find);
    assert.equal(confirmation?.service.service.id, cut);
    assert.equal(confirmation?.date, "2027-01-05");
    assert.equal(confirmation?.time, "10:30");
  });

  test("is not a confirmation without booked=1 or with malformed values", () => {
    const wrong = [
      { ...booked, booked: undefined },
      { ...booked, booked: "yes" },
      { ...booked, service: "nope" },
      { ...booked, service: undefined },
      { ...booked, date: "2027-02-30" },
      { ...booked, date: undefined },
      { ...booked, time: "25:00" },
      { ...booked, time: "<b>" },
      { ...booked, time: undefined },
    ];
    for (const params of wrong) {
      assert.equal(
        resolveConfirmation(params, find),
        null,
        JSON.stringify(params),
      );
    }
  });
});
