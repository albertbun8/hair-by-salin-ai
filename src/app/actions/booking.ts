"use server";

import { bookingPage } from "@/data/bookingPage";
import { getBusyTimes } from "@/lib/bookingQueries";
import { checkBookingRequest, type BookingState } from "@/lib/bookingRequest";

export type { BookingState };

// The last step of /booking (PLAN.md step 34): validates and re-checks the
// time, saves nothing yet (step 35).
export async function requestBooking(
  _previous: BookingState,
  formData: FormData,
): Promise<BookingState> {
  return checkBookingRequest(formData, async () => {
    const now = new Date();
    return {
      ...(await getBusyTimes(now)),
      now,
      daysPerPage: bookingPage.daysPerPage,
    };
  });
}
