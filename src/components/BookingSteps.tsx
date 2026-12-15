import PriceTag from "@/components/PriceTag";
import ServiceName from "@/components/ServiceName";
import { bookingRules } from "@/data/booking";
import { bookingPage } from "@/data/bookingPage";
import { formatTime } from "@/data/hours";
import {
  bookingHref,
  formatDay,
  stepLinks,
  type BookingStep,
} from "@/lib/bookingFlow";
import { localTime } from "@/lib/availability";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

const order = ["service", "date", "time", "details"] as const;

// Where the visitor is in the flow, and what they chose so far, each choice
// with a link back to change it.
export default function BookingSteps({ step }: { step: BookingStep }) {
  const current = order.indexOf(step.step);
  const links = stepLinks(step);
  const service = step.step === "service" ? null : step.service;
  const date =
    step.step === "time" || step.step === "details" ? step.date : null;
  const time =
    step.step === "details"
      ? formatTime(localTime(step.startsAt, bookingRules.timeZone))
      : null;

  return (
    <>
      {/* Two by two on phones, where four labels do not fit on one line. */}
      <ol
        className="mx-auto mt-8 grid w-fit grid-cols-2 gap-x-8 gap-y-1 text-xs tracking-[0.16em] uppercase sm:flex sm:gap-x-6"
        // Preflight removes the markers, and Safari then stops calling it a list.
        role="list"
        aria-label={bookingPage.stepsLabel}
      >
        {order.map((name, i) => {
          // One span, so a flex parent keeps the space after the number.
          const label = (
            <span>
              <span className="lining-nums">{i + 1}.</span>{" "}
              {bookingPage.steps[name]}
            </span>
          );
          const href = links[name];
          return (
            <li
              key={name}
              aria-current={i === current ? "step" : undefined}
              className={
                i === current
                  ? "flex min-h-11 w-fit items-center"
                  : "flex min-h-11 w-fit items-center text-muted"
              }
            >
              {href ? (
                // A step already passed: back to it (developer, 2026-12-14).
                <a
                  href={href}
                  className={`inline-flex min-h-11 min-w-11 items-center text-ink underline decoration-line underline-offset-4 hover:decoration-gold ${focusRing}`}
                >
                  {label}
                  <span className="sr-only"> {bookingPage.stepDone}</span>
                </a>
              ) : (
                <span
                  className={
                    i === current
                      ? "text-ink underline decoration-gold decoration-2 underline-offset-4"
                      : ""
                  }
                >
                  {label}
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {service && (
        <dl className="mt-8 divide-y divide-line border-y border-line">
          <Choice
            label={bookingPage.steps.service}
            href={links.service ?? bookingHref({})}
            value={
              <>
                <span className="font-serif text-xl font-medium lining-nums">
                  <ServiceName name={service.service.name} />
                </span>{" "}
                <span className="text-sm whitespace-nowrap">
                  · <PriceTag price={service.service.price} />
                </span>
              </>
            }
          />
          {date && (
            <Choice
              label={bookingPage.steps.date}
              href={links.date ?? bookingHref({ service: service.service.id })}
              value={formatDay(date)}
            />
          )}
          {date && time && (
            <Choice
              label={bookingPage.steps.time}
              href={
                links.time ?? bookingHref({ service: service.service.id, date })
              }
              value={<span className="lining-nums">{time}</span>}
            />
          )}
        </dl>
      )}
    </>
  );
}

function Choice({
  label,
  value,
  href,
}: {
  label: string;
  value: React.ReactNode;
  href: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
      <div className="min-w-0">
        <dt className="text-xs tracking-[0.16em] text-muted uppercase">
          {label}
        </dt>
        <dd className="mt-1">{value}</dd>
      </div>
      <a
        href={href}
        className={`inline-flex min-h-11 items-center text-xs tracking-[0.16em] uppercase underline underline-offset-4 ${focusRing}`}
      >
        {bookingPage.change}
        <span className="sr-only"> {label.toLowerCase()}</span>
      </a>
    </div>
  );
}
