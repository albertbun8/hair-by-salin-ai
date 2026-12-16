import { sql } from "drizzle-orm";
import {
  check,
  index,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { Price } from "@/data/services";

// Booking database (PLAN.md step 32). Postgres on Supabase, through Drizzle.
// Services and hours stay in src/data/ for now; a booking keeps the service's
// id, name and price as they were when it was made, so history stays right
// when the menu changes.
//
// Every table has row level security on and no policy: Supabase's public Data
// API (anon key) cannot read or write them. Our server connects as the
// database owner, which RLS does not restrict.
//
// Times are timestamptz (stored in UTC); the salon's time zone is
// America/Toronto, applied by the availability logic (step 33).

const createdAt = timestamp("created_at", { withTimezone: true })
  .notNull()
  .defaultNow();

export const clients = pgTable(
  "clients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    /**
     * Stored as given; unique ignoring case. A returning client is looked up
     * by lower(email) (saveBooking, src/lib/bookingSave.ts), never inserted
     * blindly.
     */
    email: text("email").notNull(),
    phone: text("phone"),
    createdAt,
  },
  (t) => [uniqueIndex("clients_email_key").on(sql`lower(${t.email})`)],
).enableRLS();

export const bookingStatus = pgEnum("booking_status", [
  "confirmed",
  "cancelled",
]);

export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      // A client with bookings cannot be deleted; erasing one (step 37) means
      // anonymising them or deleting their bookings first.
      .references(() => clients.id, { onDelete: "restrict" }),
    /** `Service.id` in src/data/services.ts. */
    serviceId: text("service_id").notNull(),
    /** Name and price when booked. */
    serviceName: text("service_name").notNull(),
    servicePrice: jsonb("service_price").$type<Price>().notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    status: bookingStatus("status").notNull().default("confirmed"),
    /** What the client wrote when booking. */
    note: text("note"),
    createdAt,
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  },
  (t) => [
    check("bookings_time_order", sql`${t.endsAt} > ${t.startsAt}`),
    index("bookings_starts_at_idx").on(t.startsAt),
    index("bookings_client_id_idx").on(t.clientId),
    // Also: no two confirmed bookings may overlap (bookings_no_overlap, an
    // EXCLUDE constraint Drizzle cannot express, added in a custom migration
    // in drizzle/). It does not cover the buffer between clients nor
    // blocked_times: ends_at is the real end (step 33 applies the buffer in
    // src/lib/availability.ts), and saveBooking (src/lib/bookingSave.ts)
    // checks both inside a locked transaction.
  ],
).enableRLS();

/** Days or hours Salin is not taking bookings (holidays, breaks). */
export const blockedTimes = pgTable(
  "blocked_times",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    reason: text("reason"),
    createdAt,
  },
  (t) => [
    check("blocked_times_time_order", sql`${t.endsAt} > ${t.startsAt}`),
    index("blocked_times_starts_at_idx").on(t.startsAt),
  ],
).enableRLS();
