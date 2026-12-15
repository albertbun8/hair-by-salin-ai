import { bookingPage, type BookingField } from "../data/bookingPage.ts";
import { resolveStep, type FlowContext } from "./bookingFlow.ts";
import { emailPattern, phonePattern, readField } from "./formFields.ts";

// What the "Confirm booking" Server Action decides (PLAN.md step 34), kept
// pure so it is unit tested: the database read is passed in as `loadContext`.

export type BookingState = {
  status: "idle" | "invalid" | "notOpen" | "unavailable" | "failed";
  errors?: Partial<Record<BookingField, string>>;
  /** What was sent, so the fields keep it after an error. */
  values?: Partial<Record<BookingField, string>>;
};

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
 * Validates the details, then checks the chosen service, day and time (hidden
 * fields, so anything can be sent) are still free. Nothing is saved: step 35
 * saves the booking inside a transaction that checks the time again.
 */
export async function checkBookingRequest(
  formData: FormData,
  loadContext: () => Promise<FlowContext>,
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

  let context: FlowContext;
  try {
    context = await loadContext();
  } catch (error) {
    console.error("Booking check failed:", error);
    return { status: "failed", values };
  }
  const step = resolveStep(
    {
      service: readField(formData, "service"),
      date: readField(formData, "date"),
      time: readField(formData, "time"),
    },
    context,
  );
  if (step.step !== "details") return { status: "unavailable", values };
  return { status: "notOpen", values };
}
