import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { OpeningHours } from "../data/hours.ts";
import type { BookableService, FlowContext } from "./bookingFlow.ts";
import { checkBookingRequest } from "./bookingRequest.ts";
import { readField } from "./formFields.ts";

// Same fixtures as bookingFlow.test.ts: Tuesdays 10:00-19:00, a 60-minute
// cut, `now` four days before Tuesday 5 January 2027.
const hours: OpeningHours[] = [
  { dayOfWeek: "Tuesday", hours: { from: "10:00", to: "19:00" } },
];
const cut: BookableService = {
  service: {
    id: "cut",
    name: "Cut",
    description: null,
    price: { amount: 50, startingAt: false },
    durationMinutes: 60,
  },
  category: { id: "cuts", name: "Cuts", services: [] },
  durationMinutes: 60,
};
const context: FlowContext = {
  findService: (id) => (id === "cut" ? cut : null),
  bookings: [],
  blockedTimes: [],
  now: new Date("2027-01-01T12:00:00Z"),
  daysPerPage: 14,
  rules: {
    timeZone: "America/Toronto",
    bufferMinutes: 120,
    slotStepMinutes: 30,
    minNoticeHours: 24,
    maxDaysAhead: 20,
  },
  hours,
};
const load = async () => context;

function form(fields: Record<string, string> = {}) {
  const data = new FormData();
  const all = {
    service: "cut",
    date: "2027-01-05",
    time: "10:30",
    firstName: "Ana",
    lastName: "Lee",
    email: "ana@example.com",
    phone: "613 555 0100",
    note: "",
    ...fields,
  };
  for (const [key, value] of Object.entries(all)) data.set(key, value);
  return data;
}

describe("checkBookingRequest", () => {
  test("accepts a valid request for a free time, and saves nothing", async () => {
    const state = await checkBookingRequest(form(), load);
    assert.equal(state.status, "notOpen");
  });

  test("refuses missing, malformed and too long fields", async () => {
    const state = await checkBookingRequest(
      form({
        firstName: "  ",
        email: "ana@",
        phone: "12",
        lastName: "x".repeat(101),
      }),
      load,
    );
    assert.equal(state.status, "invalid");
    assert.deepEqual(Object.keys(state.errors ?? {}).sort(), [
      "email",
      "firstName",
      "lastName",
      "phone",
    ]);
  });

  test("does not read the database when the fields are invalid", async () => {
    let loaded = false;
    await checkBookingRequest(form({ email: "" }), async () => {
      loaded = true;
      return context;
    });
    assert.equal(loaded, false);
  });

  test("refuses a time taken since the page was shown", async () => {
    const taken = {
      ...context,
      bookings: [
        {
          startsAt: new Date("2027-01-05T16:00:00Z"),
          endsAt: new Date("2027-01-05T17:00:00Z"),
        },
      ],
    };
    const state = await checkBookingRequest(form(), async () => taken);
    assert.equal(state.status, "unavailable");
  });

  test("refuses forged hidden fields", async () => {
    const forged: Record<string, string>[] = [
      { service: "nope" },
      { date: "2027-01-04" },
      { time: "03:00" },
      { time: "" },
    ];
    for (const fields of forged) {
      const state = await checkBookingRequest(form(fields), load);
      assert.equal(state.status, "unavailable", JSON.stringify(fields));
    }
  });

  test("reports a database failure", async () => {
    const original = console.error;
    console.error = () => {};
    try {
      const state = await checkBookingRequest(form(), async () => {
        throw new Error("down");
      });
      assert.equal(state.status, "failed");
    } finally {
      console.error = original;
    }
  });
});

describe("readField", () => {
  test("trims and folds spaces, except in multiline fields", () => {
    const data = new FormData();
    data.set("name", "  Ana \n  Lee ");
    data.set("note", "  line one\n\nline two  ");
    assert.equal(readField(data, "name"), "Ana Lee");
    assert.equal(readField(data, "note", true), "line one\n\nline two");
    assert.equal(readField(data, "missing"), "");
  });
});
