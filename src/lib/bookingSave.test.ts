import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import type { OpeningHours } from "../data/hours.ts";
import * as schema from "../db/schema.ts";
import type { BookableService, FlowContext } from "./bookingFlow.ts";
import {
  isOverlapError,
  readConfirmation,
  saveBooking,
  type ClientDetails,
  type Database,
} from "./bookingSave.ts";

// saveBooking against a real Postgres: PGlite, in memory, with the migrations
// in drizzle/ (the bookings_no_overlap constraint included). PGlite has one
// connection and runs transactions one after the other, so these tests cannot
// prove the advisory lock: they pass without it. What they prove is that each
// save re-reads and re-checks inside its transaction.

// Same fixtures as bookingFlow.test.ts: Tuesdays 10:00-19:00, a 60-minute
// cut, `now` four days before Tuesday 5 January 2027 (Toronto is UTC-5).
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
const context: Omit<FlowContext, "bookings" | "blockedTimes"> = {
  findService: (id) => (id === "cut" ? cut : null),
  now: new Date("2027-01-01T12:00:00Z"),
  rules: {
    timeZone: "America/Toronto",
    bufferMinutes: 120,
    slotStepMinutes: 30,
    minNoticeHours: 24,
    maxDaysAhead: 20,
  },
  hours,
};
const ana: ClientDetails = {
  firstName: "Ana",
  lastName: "Lee",
  email: "ana@example.com",
  phone: "613 555 0100",
  note: "",
};
const at = (time: string, date = "2027-01-05") => ({
  service: "cut",
  date,
  time,
});

let client: PGlite;
let db: Database;

before(async () => {
  client = new PGlite();
  const pglite = drizzle(client, { schema });
  await migrate(pglite, {
    migrationsFolder: fileURLToPath(new URL("../../drizzle", import.meta.url)),
  });
  db = pglite;
});

beforeEach(async () => {
  await db.execute(sql`truncate bookings, clients, blocked_times`);
});

after(async () => {
  await client.close();
});

const allBookings = () => db.select().from(schema.bookings);
const allClients = () => db.select().from(schema.clients);

describe("saveBooking", () => {
  test("saves the booking and a new client", async () => {
    const result = await saveBooking(db, at("10:30"), ana, context);
    const [booking] = await allBookings();
    const [saved] = await allClients();
    assert.deepEqual(result, { status: "booked", id: booking.id });
    assert.equal(booking.clientId, saved.id);
    assert.equal(booking.serviceId, "cut");
    assert.equal(booking.serviceName, "Cut");
    assert.deepEqual(booking.servicePrice, { amount: 50, startingAt: false });
    assert.equal(booking.startsAt.toISOString(), "2027-01-05T15:30:00.000Z");
    assert.equal(booking.endsAt.toISOString(), "2027-01-05T16:30:00.000Z");
    assert.equal(booking.status, "confirmed");
    assert.equal(booking.note, null);
    assert.equal(saved.email, "ana@example.com");
    assert.equal(saved.phone, "613 555 0100");
  });

  test("keeps the note", async () => {
    await saveBooking(db, at("10:30"), { ...ana, note: "Curly hair" }, context);
    const [booking] = await allBookings();
    assert.equal(booking.note, "Curly hair");
  });

  test("finds a returning client by email, case ignored, and keeps their details", async () => {
    await saveBooking(db, at("10:00"), ana, context);
    const result = await saveBooking(
      db,
      at("10:00", "2027-01-12"),
      { ...ana, firstName: "Someone", email: "ANA@Example.com", phone: "1" },
      context,
    );
    assert.equal(result.status, "booked");
    const saved = await allClients();
    assert.equal(saved.length, 1);
    assert.equal(saved[0].firstName, "Ana");
    assert.equal(saved[0].phone, "613 555 0100");
    const booked = await allBookings();
    assert.equal(booked.length, 2);
    assert.ok(booked.every((b) => b.clientId === saved[0].id));
  });

  test("refuses the same time twice", async () => {
    await saveBooking(db, at("10:30"), ana, context);
    const again = await saveBooking(
      db,
      at("10:30"),
      { ...ana, email: "bo@example.com" },
      context,
    );
    assert.deepEqual(again, { status: "unavailable" });
    assert.equal((await allBookings()).length, 1);
  });

  test("books only one of two requests sent together for the same time", async () => {
    const results = await Promise.all([
      saveBooking(db, at("10:30"), ana, context),
      saveBooking(
        db,
        at("10:30"),
        { ...ana, email: "bo@example.com" },
        context,
      ),
    ]);
    assert.deepEqual(results.map((r) => r.status).sort(), [
      "booked",
      "unavailable",
    ]);
    assert.equal((await allBookings()).length, 1);
  });

  test("keeps the buffer after a booking", async () => {
    await saveBooking(db, at("10:00"), ana, context);
    // 10:00-11:00, then 2 hours of buffer: 12:30 is refused, 13:00 is free.
    const other = { ...ana, email: "bo@example.com" };
    const refused = await saveBooking(db, at("12:30"), other, context);
    assert.equal(refused.status, "unavailable");
    const accepted = await saveBooking(db, at("13:00"), other, context);
    assert.equal(accepted.status, "booked");
  });

  test("refuses a blocked time", async () => {
    await db.insert(schema.blockedTimes).values({
      startsAt: new Date("2027-01-05T15:00:00Z"),
      endsAt: new Date("2027-01-05T17:00:00Z"),
    });
    const result = await saveBooking(db, at("10:30"), ana, context);
    assert.equal(result.status, "unavailable");
    assert.equal((await allClients()).length, 0);
  });

  test("lets a cancelled booking's time be booked again", async () => {
    await saveBooking(db, at("10:30"), ana, context);
    await db
      .update(schema.bookings)
      .set({ status: "cancelled", cancelledAt: new Date() });
    const result = await saveBooking(
      db,
      at("10:30"),
      { ...ana, email: "bo@example.com" },
      context,
    );
    assert.equal(result.status, "booked");
  });

  test("refuses forged hidden fields and saves nothing", async () => {
    const forged = [
      { ...at("10:30"), service: "nope" },
      at("10:30", "2027-01-04"),
      at("03:00"),
      at(""),
      at("10:30", "2026-12-29"),
    ];
    for (const params of forged) {
      const result = await saveBooking(db, params, ana, context);
      assert.equal(result.status, "unavailable", JSON.stringify(params));
    }
    assert.equal((await allBookings()).length, 0);
    assert.equal((await allClients()).length, 0);
  });
});

describe("readConfirmation", () => {
  test("reads a saved booking back in the salon's time zone", async () => {
    const result = await saveBooking(db, at("10:30"), ana, context);
    assert.equal(result.status, "booked");
    const id = result.status === "booked" ? result.id : "";
    assert.deepEqual(await readConfirmation(db, id, "America/Toronto"), {
      serviceName: "Cut",
      date: "2027-01-05",
      time: "10:30",
    });
  });

  test("shows nothing for a cancelled, unknown or malformed id", async () => {
    const result = await saveBooking(db, at("10:30"), ana, context);
    const id = result.status === "booked" ? result.id : "";
    await db.update(schema.bookings).set({ status: "cancelled" });
    assert.equal(await readConfirmation(db, id), null);
    assert.equal(
      await readConfirmation(db, "6f1c2a8e-0b7d-4c1e-9a55-3d2f8b1e4c70"),
      null,
    );
    // Malformed: refused before the query (Postgres would throw on it).
    assert.equal(await readConfirmation(db, "1' or '1'='1"), null);
    assert.equal(await readConfirmation(db, ""), null);
  });
});

describe("isOverlapError", () => {
  test("recognises the database refusing overlapping bookings", async () => {
    await saveBooking(db, at("10:30"), ana, context);
    const [first] = await allBookings();
    const error = await db
      .insert(schema.bookings)
      .values({ ...first, id: undefined, startsAt: new Date(first.startsAt) })
      .then(
        () => null,
        (e: unknown) => e,
      );
    assert.ok(error, "the overlapping insert should fail");
    assert.equal(isOverlapError(error), true);
  });

  test("ignores other errors", () => {
    assert.equal(isOverlapError(new Error("down")), false);
    assert.equal(isOverlapError({ code: "23505" }), false);
    assert.equal(isOverlapError(null), false);
  });
});
