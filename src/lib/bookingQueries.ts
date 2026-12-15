import "server-only";
import { and, eq, gt, lt } from "drizzle-orm";
import { bookingRules } from "@/data/booking";
import { getDb } from "@/db";
import { blockedTimes, bookings } from "@/db/schema";
import type { BusyTimes } from "@/lib/bookingFlow";

const DAY = 24 * 60 * 60_000;

/**
 * Confirmed bookings and blocked times that can touch the booking window
 * (from a day before now, for the buffer, to a day past its last day).
 * Read only: step 35 checks again inside the transaction that saves.
 */
export async function getBusyTimes(now: Date): Promise<BusyTimes> {
  const from = new Date(now.getTime() - DAY);
  const to = new Date(now.getTime() + (bookingRules.maxDaysAhead + 2) * DAY);
  const db = getDb();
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
