// No imports: the booking details form, a client component, uses it, and
// booking.ts would bring the whole service menu into the browser.

/** Text of the booking flow on /booking (PLAN.md step 34). */
export const bookingPage = {
  title: "Book an appointment",
  eyebrow: "Online booking",
  steps: {
    service: "Service",
    date: "Day",
    time: "Time",
    details: "Your details",
  },
  headings: {
    service: "Choose a service",
    date: "Choose a day",
    time: "Choose a time",
    details: "Your details",
  },
  change: "Change",
  /** Name of the navigation between months. */
  months: "Months",
  /** Name of the step indicator. */
  stepsLabel: "Booking steps",
  /** Read after a step already done. */
  stepDone: "(done)",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  /** Read after a day of the calendar that cannot be booked. */
  dayClosed: "not available",
  notices: {
    unknownService:
      "That service cannot be booked online. Please choose one below.",
    dateUnavailable: "That day is no longer available. Please choose another.",
    timeUnavailable: "That time is no longer available. Please choose another.",
  },
  noDays: "No times are open online at the moment. Please call",
  loadFailed: "Online booking is unavailable right now. Please call",
  policy: {
    title: "Cancellation policy",
    // TODO: placeholder. Sample text until Salin gives her policy (step 28);
    // shown with `label` so it never reads as a real rule.
    label: "Sample, to be confirmed",
    text: "Please give at least 24 hours' notice if you need to cancel or move your appointment.",
  },
  fields: {
    firstName: { label: "First name", autoComplete: "given-name" },
    lastName: { label: "Last name", autoComplete: "family-name" },
    email: { label: "Email", autoComplete: "email" },
    phone: { label: "Phone", autoComplete: "tel" },
    note: { label: "Note for Salin", optional: "(optional)" },
  },
  /** Shared by the browser checks (`maxLength`) and the server. */
  maxLength: {
    firstName: 100,
    lastName: 100,
    email: 254,
    phone: 30,
    note: 1000,
  },
  submit: "Confirm booking",
  sending: "Booking…",
  invalid: "Please check the fields marked below.",
  // TODO: placeholder wording, to confirm with Salin (step 28). The email
  // (step 36) is sent before this shows but may have failed, and the page can
  // be reloaded days later: no word about when it arrives.
  booked: {
    heading: "You’re booked",
    intro: "Your appointment is saved:",
    email: "You will also receive a confirmation by email.",
    change: "To change or cancel it, please call",
    home: "Back to the home page",
    notFound:
      "We could not find this booking. To check your appointment, please call",
  },
  unavailable: "Sorry, this time is no longer available.",
  chooseAnother: "Choose another time",
  failed: "We could not save your booking. Please try again or call",
  errors: {
    required: "Please fill in this field.",
    email: "Please enter a valid email address.",
    phone: "Please enter a valid phone number.",
    tooLong: "This is too long.",
  },
} as const;

export type BookingField = keyof typeof bookingPage.fields;
