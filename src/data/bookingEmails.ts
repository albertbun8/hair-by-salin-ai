// Text of the emails sent when a booking is saved (PLAN.md step 36), built in
// src/lib/bookingEmails.ts. Plain text for now.
// TODO: placeholder wording, to confirm with Salin (step 28). The sample
// cancellation policy is left out: in an email it would read as a real rule.

export const bookingEmails = {
  client: {
    /** Followed by the day and time. */
    subject: "Your appointment with Hair by Salin:",
    greeting: "Hi",
    intro: "Your appointment is booked.",
    where: "Where",
    change: "To change or cancel it, please call",
    signOff: "Hair by Salin",
  },
  salon: {
    /** Followed by the service, day and time. */
    subject: "New booking:",
    intro: "A new appointment was booked on the website.",
    client: "Client",
    email: "Email",
    phone: "Phone",
    note: "Note",
    /** A returning client keeps the name and phone stored with their email. */
    asEntered: "As entered in the form.",
  },
  service: "Service",
  date: "Date",
  time: "Time",
  /** Between the day and the time in a subject. */
  at: "at",
} as const;
