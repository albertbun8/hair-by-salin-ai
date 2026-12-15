"use server";

import { bookingPage, type BookingField } from "@/data/booking";
import { resolveStep } from "@/lib/bookingFlow";
import { getBusyTimes } from "@/lib/bookingQueries";
import { emailPattern, phonePattern, readField } from "@/lib/formFields";

export type BookingState = {
  status: "idle" | "invalid" | "notOpen" | "unavailable" | "failed";
  errors?: Partial<Record<BookingField, string>>;
  /** What was sent, so the fields keep it after an error. */
  values?: Partial<Record<BookingField, string>>;
};

const { maxLength, errors: messages } = bookingPage;

// The last step of /booking (PLAN.md step 34). Validates the details on the
// server (the browser checks the same rules first) and checks the chosen time
// is still free. Nothing is saved yet: step 35 saves the booking, inside a
// transaction that checks the time again.
export async function requestBooking(
  _previous: BookingState,
  formData: FormData,
): Promise<BookingState> {
  const values = {
    firstName: readField(formData, "firstName"),
    lastName: readField(formData, "lastName"),
    email: readField(formData, "email"),
    phone: readField(formData, "phone"),
    note: readField(formData, "note", true),
  } satisfies Record<BookingField, string>;

  const errors: Partial<Record<BookingField, string>> = {};
  for (const field of ["firstName", "lastName", "email", "phone"] as const) {
    if (!values[field]) errors[field] = messages.required;
  }
  if (values.email && !emailPattern.test(values.email)) {
    errors.email = messages.email;
  }
  if (values.phone && !phonePattern.test(values.phone)) {
    errors.phone = messages.phone;
  }
  for (const field of Object.keys(maxLength) as BookingField[]) {
    if (values[field].length > maxLength[field]) {
      errors[field] = messages.tooLong;
    }
  }
  if (Object.keys(errors).length > 0) {
    return { status: "invalid", errors, values };
  }

  try {
    const now = new Date();
    const step = resolveStep(
      {
        service: readField(formData, "service"),
        date: readField(formData, "date"),
        time: readField(formData, "time"),
      },
      {
        ...(await getBusyTimes(now)),
        now,
        daysPerPage: bookingPage.daysPerPage,
      },
    );
    if (step.step !== "details") return { status: "unavailable", values };
  } catch (error) {
    console.error("Booking check failed:", error);
    return { status: "failed", values };
  }
  return { status: "notOpen", values };
}
