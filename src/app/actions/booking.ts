"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { bookingHref } from "@/lib/bookingFlow";
import { checkBookingRequest, type BookingState } from "@/lib/bookingRequest";
import { saveBooking } from "@/lib/bookingSave";

export type { BookingState };

// The last step of /booking (PLAN.md steps 34, 35): validates the details and
// saves the booking if the time is still free, then shows the confirmation.
export async function requestBooking(
  _previous: BookingState,
  formData: FormData,
): Promise<BookingState> {
  const state = await checkBookingRequest(formData, (params, details) =>
    saveBooking(getDb(), params, details, { now: new Date() }),
  );
  // A redirect, not a returned state: without JavaScript the page is rendered
  // again after the POST, and the time just booked would show as taken.
  // Without JavaScript it is a 303, so reloading does not post again.
  // Outside any try/catch: redirect() throws to work.
  if (state.status === "booked" && state.booking) {
    redirect(bookingHref({ ...state.booking, booked: "1" }));
  }
  return state;
}
