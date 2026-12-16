import "server-only";
import { getDb } from "@/db";
import type { BusyTimes } from "@/lib/bookingFlow";
import { readBusyTimes } from "@/lib/bookingSave";

/**
 * Confirmed bookings and blocked times for the steps of /booking. Read only:
 * `saveBooking` reads them again inside the transaction that saves.
 */
export async function getBusyTimes(now: Date): Promise<BusyTimes> {
  return readBusyTimes(getDb(), now);
}
