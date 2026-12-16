import { bookingPage, type BookingField } from "../data/bookingPage.ts";
import type { BookingParams } from "./bookingFlow.ts";
import type { ClientDetails, SaveResult } from "./bookingSave.ts";
import { emailPattern, phonePattern, readField } from "./formFields.ts";

// What the "Confirm booking" Server Action decides (PLAN.md steps 34, 35),
// kept apart from the database so it is unit tested: saving is passed in as
// `save` (`saveBooking` in bookingSave.ts in the app).

export type BookingState = {
  status: "idle" | "invalid" | "booked" | "unavailable" | "failed";
  errors?: Partial<Record<BookingField, string>>;
  /** What was sent, so the fields keep it after an error. */
  values?: Partial<Record<BookingField, string>>;
  /** What was booked, for the confirmation's URL. */
  booking?: Required<Pick<BookingParams, "service" | "date" | "time">>;
};

export type SaveRequest = (
  params: Required<Pick<BookingParams, "service" | "date" | "time">>,
  details: ClientDetails,
) => Promise<SaveResult>;

const { maxLength, errors: messages } = bookingPage;

export function validateDetails(
  values: Record<BookingField, string>,
): Partial<Record<BookingField, string>> {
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
  return errors;
}

/**
 * Validates the details, then saves the booking through `save`, which checks
 * again that the chosen service, day and time (hidden fields, so anything can
 * be sent) are still free.
 */
export async function checkBookingRequest(
  formData: FormData,
  save: SaveRequest,
): Promise<BookingState> {
  const values = {
    firstName: readField(formData, "firstName"),
    lastName: readField(formData, "lastName"),
    email: readField(formData, "email"),
    phone: readField(formData, "phone"),
    note: readField(formData, "note", true),
  } satisfies Record<BookingField, string>;

  const errors = validateDetails(values);
  if (Object.keys(errors).length > 0) {
    return { status: "invalid", errors, values };
  }

  let result: SaveResult;
  try {
    result = await save(
      {
        service: readField(formData, "service"),
        date: readField(formData, "date"),
        time: readField(formData, "time"),
      },
      values,
    );
  } catch (error) {
    console.error("Booking failed:", error);
    return { status: "failed", values };
  }
  if (result.status !== "booked") return { status: "unavailable", values };
  const { service, date, time } = result;
  return { status: "booked", booking: { service, date, time } };
}
