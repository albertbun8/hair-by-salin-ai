import BookingNotice from "@/components/BookingNotice";
import { bookingPage } from "@/data/bookingPage";
import { site } from "@/data/site";
import { bookingHref, formatDay, type BookingStep } from "@/lib/bookingFlow";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

const monthLink = `inline-flex min-h-11 min-w-11 items-center justify-center text-gold hover:text-ink ${focusRing}`;

// A week from Sunday (developer, 2026-12-14); 2027-01-03 is a Sunday.
const weekdays = Array.from({ length: 7 }, (_, i) => {
  const date = `2027-01-0${3 + i}`;
  return {
    short: formatDay(date, { weekday: "short" }),
    long: formatDay(date, { weekday: "long" }),
  };
});

function Arrow({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <path d={direction === "left" ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"} />
    </svg>
  );
}

// Step 2 (PLAN.md step 34b): a month calendar, one month at a time with
// previous / next links (developer, 2026-12-14). Open days are links; the
// others are shown, so the weekdays line up, but cannot be picked.
export default function BookingDayPicker({
  step,
}: {
  step: Extract<BookingStep, { step: "date" }>;
}) {
  const service = step.service.service.id;
  const monthName = formatDay(`${step.month}-01`, {
    month: "long",
    year: "numeric",
  });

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

      {!step.anyOpen ? (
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
        <div className="mx-auto mt-6 max-w-md">
          <nav
            aria-label={bookingPage.months}
            className="flex items-center justify-between gap-2"
          >
            {step.previousMonth ? (
              <a
                href={bookingHref({ service, month: step.previousMonth })}
                className={monthLink}
              >
                <Arrow direction="left" />
                <span className="sr-only">{bookingPage.previousMonth}</span>
              </a>
            ) : (
              <span className="min-w-11" />
            )}
            <h3 id="booking-month" className="font-serif text-xl lining-nums">
              {monthName}
            </h3>
            {step.nextMonth ? (
              <a
                href={bookingHref({ service, month: step.nextMonth })}
                className={monthLink}
              >
                <Arrow direction="right" />
                <span className="sr-only">{bookingPage.nextMonth}</span>
              </a>
            ) : (
              <span className="min-w-11" />
            )}
          </nav>

          <table
            aria-labelledby="booking-month"
            className="mt-3 w-full table-fixed border-collapse text-center"
          >
            <thead>
              <tr>
                {weekdays.map((day) => (
                  <th
                    key={day.long}
                    scope="col"
                    abbr={day.long}
                    className="pb-2 text-xs font-normal tracking-[0.12em] text-muted uppercase"
                  >
                    {day.short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {step.weeks.map((week, w) => (
                <tr key={w}>
                  {week.map((day, d) => (
                    // No padding on phones: at 360px the 312px table gives each cell
                    // 44.6px, just above the 44px tap target.
                    <td key={day?.date ?? `pad-${d}`} className="p-0 sm:p-1">
                      {day &&
                        (day.open ? (
                          <a
                            href={bookingHref({ service, date: day.date })}
                            className={`flex aspect-square min-h-11 w-full items-center justify-center border border-gold font-medium lining-nums hover:bg-sand ${focusRing}`}
                          >
                            <span aria-hidden="true">
                              {Number(day.date.slice(8))}
                            </span>
                            <span className="sr-only">
                              {formatDay(day.date)}
                            </span>
                          </a>
                        ) : (
                          <span className="flex aspect-square min-h-11 w-full items-center justify-center text-muted lining-nums">
                            <span aria-hidden="true">
                              {Number(day.date.slice(8))}
                            </span>
                            <span className="sr-only">
                              {formatDay(day.date)}, {bookingPage.dayClosed}
                            </span>
                          </span>
                        ))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
