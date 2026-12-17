"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { sendBookingEmails } from "@/lib/bookingEmails";
import { bookingHref, findBookableService } from "@/lib/bookingFlow";
import { checkBookingRequest, type BookingState } from "@/lib/bookingRequest";
import { saveBooking } from "@/lib/bookingSave";

export type { BookingState };

// The last step of /booking (PLAN.md steps 34, 35, 36): validates the details,
// saves the booking if the time is still free, emails the client and Salin,
// then shows the confirmation.
export async function requestBooking(
  _previous: BookingState,
  formData: FormData,
): Promise<BookingState> {
  const state = await checkBookingRequest(formData, async (params, details) => {
    const result = await saveBooking(getDb(), params, details, {
      now: new Date(),
    });
    if (result.status === "booked") {
      // Awaited, not in after(): Next.js calls after() best-effort, and a
      // confirmation should not be dropped. Never throws: a failed email is
      // logged and the booking stands. A saved booking's service exists.
      await sendBookingEmails(
        {
          id: result.id,
          serviceName:
            findBookableService(params.service)?.service.name ?? params.service,
          date: params.date,
          time: params.time,
        },
        details,
      );
    }
    return result;
  });
  // A redirect, not a returned state: without JavaScript the page is rendered
  // again after the POST, and the time just booked would show as taken.
  // Without JavaScript it is a 303, so reloading does not post again.
  // Outside any try/catch: redirect() throws to work.
  if (state.status === "booked" && state.bookingId) {
    redirect(bookingHref({ booked: state.bookingId }));
  }
  return state;
}
