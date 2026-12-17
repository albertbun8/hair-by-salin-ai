import { bookingEmails as text } from "../data/bookingEmails.ts";
import { formatTime } from "../data/hours.ts";
import { site } from "../data/site.ts";
import { formatDay } from "./bookingFlow.ts";
import type { ClientDetails } from "./bookingSave.ts";
import {
  readEmailConfig,
  sendEmail,
  type EmailConfig,
  type EmailMessage,
  type Fetch,
} from "./email.ts";

// The emails sent once a booking is saved (PLAN.md step 36): a confirmation
// to the client and a notice to Salin (BOOKING_NOTIFY_EMAIL; the developer's
// address for now). Reminders come later (step 36a).

export type SavedBooking = {
  id: string;
  serviceName: string;
  /** "YYYY-MM-DD" and "HH:MM", in the salon's time zone. */
  date: string;
  time: string;
};

function when(booking: SavedBooking) {
  const day = formatDay(booking.date, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  return { day, time: formatTime(booking.time) };
}

const { address } = site;
const addressLine = `${address.street}, ${address.locality}, ${address.region} ${address.postalCode} (${address.venue[0].toLowerCase()}${address.venue.slice(1)})`;

export function clientConfirmationEmail(
  booking: SavedBooking,
  details: ClientDetails,
): EmailMessage {
  const { day, time } = when(booking);
  const t = text.client;
  return {
    to: details.email,
    subject: `${t.subject} ${day} ${text.at} ${time}`,
    text: [
      `${t.greeting} ${details.firstName},`,
      "",
      t.intro,
      "",
      `${text.service}: ${booking.serviceName}`,
      `${text.date}: ${day}`,
      `${text.time}: ${time}`,
      `${t.where}: ${addressLine}`,
      "",
      `${t.change} ${site.phone}.`,
      "",
      t.signOff,
    ].join("\n"),
    idempotencyKey: `booking-${booking.id}-client`,
  };
}

export function salonNotificationEmail(
  booking: SavedBooking,
  details: ClientDetails,
  to: string,
): EmailMessage {
  const { day, time } = when(booking);
  const t = text.salon;
  return {
    to,
    subject: `${t.subject} ${booking.serviceName}, ${day} ${text.at} ${time}`,
    text: [
      t.intro,
      "",
      `${text.service}: ${booking.serviceName}`,
      `${text.date}: ${day}`,
      `${text.time}: ${time}`,
      "",
      `${t.client}: ${details.firstName} ${details.lastName}`,
      `${t.email}: ${details.email}`,
      `${t.phone}: ${details.phone}`,
      ...(details.note ? [`${t.note}: ${details.note}`] : []),
      t.asEntered,
    ].join("\n"),
    // Answering the notice writes to the client.
    replyTo: details.email,
    idempotencyKey: `booking-${booking.id}-salon`,
  };
}

/**
 * Sends both emails. Never throws: the booking is already saved, so a failed
 * email is only logged, by booking id (our messages name no client; Resend's
 * error text may name the account owner's address), and the visitor still
 * sees the confirmation.
 */
export async function sendBookingEmails(
  booking: SavedBooking,
  details: ClientDetails,
  options: { config?: EmailConfig | null; fetchFn?: Fetch } = {},
): Promise<void> {
  try {
    await sendBoth(booking, details, options);
  } catch (error) {
    console.error(`Booking ${booking.id}: the emails failed:`, error);
  }
}

async function sendBoth(
  booking: SavedBooking,
  details: ClientDetails,
  {
    config = readEmailConfig(),
    fetchFn = fetch,
  }: { config?: EmailConfig | null; fetchFn?: Fetch },
): Promise<void> {
  if (!config) {
    console.error(
      `RESEND_API_KEY or EMAIL_FROM is not set; no email sent for booking ${booking.id}.`,
    );
    return;
  }
  const messages: [string, EmailMessage][] = [
    ["client", clientConfirmationEmail(booking, details)],
  ];
  if (config.notifyTo) {
    messages.push([
      "salon",
      salonNotificationEmail(booking, details, config.notifyTo),
    ]);
  } else {
    console.error(
      `BOOKING_NOTIFY_EMAIL is not set; nobody was told about booking ${booking.id}.`,
    );
  }
  const results = await Promise.allSettled(
    messages.map(([, message]) => sendEmail(message, config, fetchFn)),
  );
  results.forEach((result, i) => {
    if (result.status === "rejected") {
      console.error(
        `Booking ${booking.id}: the ${messages[i][0]} email failed:`,
        result.reason,
      );
    }
  });
}
