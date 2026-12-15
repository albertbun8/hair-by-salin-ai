import Link from "next/link";
import BookingNotice from "@/components/BookingNotice";
import { bookingPage } from "@/data/booking";
import { site } from "@/data/site";
import { bookingHref, formatDay, type BookingStep } from "@/lib/bookingFlow";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

const pageLink = `inline-flex min-h-11 items-center text-xs tracking-[0.16em] uppercase underline underline-offset-4 ${focusRing}`;

// Step 2: the next open days, `daysPerPage` at a time (developer, 2026-12-15).
export default function BookingDayPicker({
  step,
}: {
  step: Extract<BookingStep, { step: "date" }>;
}) {
  const service = step.service.service.id;
  return (
    <section aria-labelledby="booking-step-title">
      {step.notice && (
        <BookingNotice>{bookingPage.notices[step.notice]}</BookingNotice>
      )}
      <h2
        id="booking-step-title"
        className="font-serif text-2xl font-light tracking-[0.08em] uppercase"
      >
        {bookingPage.headings.date}
      </h2>

      {step.days.length === 0 ? (
        <p className="mt-6">
          {bookingPage.noDays}{" "}
          <a
            href={site.phoneHref}
            className={`underline underline-offset-4 ${focusRing}`}
          >
            {site.phone}
          </a>
          .
        </p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {step.days.map(({ date }) => (
            <li key={date}>
              <Link
                href={bookingHref({ service, date })}
                className={`flex min-h-16 flex-col justify-center border border-line px-4 py-2 hover:border-gold ${focusRing}`}
              >
                <span className="text-xs tracking-[0.16em] text-muted uppercase">
                  {formatDay(date, { weekday: "long" })}
                </span>
                <span className="font-serif text-xl lining-nums">
                  {formatDay(date, { month: "long", day: "numeric" })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {step.pageCount > 1 && (
        <nav
          aria-label={bookingPage.headings.date}
          className="mt-6 flex justify-between gap-4"
        >
          {step.page > 1 ? (
            <Link
              href={bookingHref({ service, page: String(step.page - 1) })}
              className={pageLink}
            >
              {bookingPage.earlierDays}
            </Link>
          ) : (
            <span />
          )}
          {step.page < step.pageCount && (
            <Link
              href={bookingHref({ service, page: String(step.page + 1) })}
              className={pageLink}
            >
              {bookingPage.laterDays}
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
