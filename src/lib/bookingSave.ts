import { and, eq, gt, lt, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { bookingRules } from "../data/booking.ts";
import * as schema from "../db/schema.ts";
import { localDate, localTime } from "./availability.ts";
import {
  resolveStep,
  type BookingParams,
  type BusyTimes,
  type FlowContext,
} from "./bookingFlow.ts";

// Saving a booking (PLAN.md step 35). The database is passed in, so the tests
// run the same code against an in-memory Postgres (PGlite) with our migrations.

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

export type ClientDetails = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  note: string;
};

export type SaveResult =
  | {
      status: "booked";
      /** The new booking's id, for the confirmation's URL. */
      id: string;
    }
  | { status: "unavailable" };

const { blockedTimes, bookings, clients } = schema;

const DAY = 24 * 60 * 60_000;

/**
 * One lock for every booking save: they run one after the other, so the check
 * below always sees the bookings saved just before. Bookings are few, so
 * waiting is short. Held until the transaction ends, so it works through
 * Supabase's transaction pooler.
 */
const BOOKING_LOCK = 3_510_035;

/**
 * Confirmed bookings and blocked times that can touch the booking window
 * (from a day before now, for the buffer, to a day past its last day).
 */
export async function readBusyTimes(
  db: Pick<Database, "select">,
  now: Date,
  maxDaysAhead: number = bookingRules.maxDaysAhead,
): Promise<BusyTimes> {
  const from = new Date(now.getTime() - DAY);
  const to = new Date(now.getTime() + (maxDaysAhead + 2) * DAY);
  const [booked, blocked] = await Promise.all([
    db
      .select({ startsAt: bookings.startsAt, endsAt: bookings.endsAt })
      .from(bookings)
      .where(
        and(
          eq(bookings.status, "confirmed"),
          lt(bookings.startsAt, to),
          gt(bookings.endsAt, from),
        ),
      ),
    db
      .select({ startsAt: blockedTimes.startsAt, endsAt: blockedTimes.endsAt })
      .from(blockedTimes)
      .where(and(lt(blockedTimes.startsAt, to), gt(blockedTimes.endsAt, from))),
  ]);
  return { bookings: booked, blockedTimes: blocked };
}

/**
 * Saves a booking if the time is still free, in one locked transaction:
 * reads the busy times again, re-checks the time with the buffer and blocked
 * times (`resolveStep`), finds the client by email (case ignored) or adds
 * them, then inserts the booking. A returning client's stored name and phone
 * are kept: anyone can type someone else's email (developer, 2026-12-15).
 * The database's `bookings_no_overlap` constraint is the last guard.
 */
export async function saveBooking(
  db: Database,
  params: Required<Pick<BookingParams, "service" | "date" | "time">>,
  details: ClientDetails,
  context: Omit<FlowContext, keyof BusyTimes>,
): Promise<SaveResult> {
  try {
    return await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(${BOOKING_LOCK})`);

      const rules = context.rules ?? bookingRules;
      const busy = await readBusyTimes(tx, context.now, rules.maxDaysAhead);
      const step = resolveStep(params, { ...context, ...busy });
      if (step.step !== "details") return { status: "unavailable" };

      const [existing] = await tx
        .select({ id: clients.id })
        .from(clients)
        .where(sql`lower(${clients.email}) = lower(${details.email})`);
      const clientId =
        existing?.id ??
        (
          await tx
            .insert(clients)
            .values({
              firstName: details.firstName,
              lastName: details.lastName,
              email: details.email,
              phone: details.phone,
            })
            .returning({ id: clients.id })
        )[0].id;

      const { service, durationMinutes } = step.service;
      const [booking] = await tx
        .insert(bookings)
        .values({
          clientId,
          serviceId: service.id,
          serviceName: service.name,
          servicePrice: service.price,
          startsAt: step.startsAt,
          endsAt: new Date(step.startsAt.getTime() + durationMinutes * 60_000),
          note: details.note || null,
        })
        .returning({ id: bookings.id });

      return { status: "booked", id: booking.id };
    });
  } catch (error) {
    if (isOverlapError(error)) return { status: "unavailable" };
    throw error;
  }
}

/** Whether Postgres refused an overlapping booking (exclusion violation). */
export function isOverlapError(error: unknown): boolean {
  // Drizzle wraps the driver's error in `cause`.
  for (let e = error; e && typeof e === "object"; e = (e as Error).cause) {
    if ((e as { code?: unknown }).code === "23P01") return true;
  }
  return false;
}

export type Confirmation = {
  serviceName: string;
  /** "YYYY-MM-DD" and "HH:MM", in the salon's time zone. */
  date: string;
  time: string;
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The confirmation shown after a save (`/booking?booked=<id>`): read from the
 * database, so only a booking that exists and is still confirmed is shown. The
 * id is a random uuid, and only the service and time are shown, nothing about
 * the client. `null` for a malformed id or no such confirmed booking.
 */
export async function readConfirmation(
  db: Pick<Database, "select">,
  id: string,
  timeZone: string = bookingRules.timeZone,
): Promise<Confirmation | null> {
  if (!uuidPattern.test(id)) return null;
  const [booking] = await db
    .select({
      serviceName: bookings.serviceName,
      startsAt: bookings.startsAt,
    })
    .from(bookings)
    .where(and(eq(bookings.id, id), eq(bookings.status, "confirmed")));
  if (!booking) return null;
  return {
    serviceName: booking.serviceName,
    date: localDate(booking.startsAt, timeZone),
    time: localTime(booking.startsAt, timeZone),
  };
}
