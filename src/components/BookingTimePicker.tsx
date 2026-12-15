import BookingNotice from "@/components/BookingNotice";
import { bookingRules } from "@/data/booking";
import { bookingPage } from "@/data/bookingPage";
import { formatTime } from "@/data/hours";
import { localTime } from "@/lib/availability";
import { bookingHref, type BookingStep } from "@/lib/bookingFlow";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

// Step 3: the free start times of the chosen day.
export default function BookingTimePicker({
  step,
}: {
  step: Extract<BookingStep, { step: "time" }>;
}) {
  return (
    <section aria-labelledby="booking-step-title">
      {step.notice && (
        <BookingNotice>{bookingPage.notices[step.notice]}</BookingNotice>
      )}
      <h2
        id="booking-step-title"
        className="font-serif text-2xl font-light tracking-[0.08em] uppercase"
      >
        {bookingPage.headings.time}
      </h2>
      <ul className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
        {step.slots.map((slot) => {
          const time = localTime(slot, bookingRules.timeZone);
          return (
            <li key={time}>
              <a
                href={bookingHref({
                  service: step.service.service.id,
                  date: step.date,
                  time,
                })}
                className={`flex min-h-11 items-center justify-center border border-line px-2 text-sm whitespace-nowrap lining-nums hover:border-gold ${focusRing}`}
              >
                {formatTime(time)}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
