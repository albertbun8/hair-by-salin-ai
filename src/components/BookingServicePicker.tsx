import Link from "next/link";
import BookingNotice from "@/components/BookingNotice";
import PriceTag from "@/components/PriceTag";
import ServiceName from "@/components/ServiceName";
import { bookingPage } from "@/data/booking";
import {
  bookableCategories,
  bookingHref,
  type BookingStep,
} from "@/lib/bookingFlow";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

// Step 1: every service that can be booked on its own, by category.
export default function BookingServicePicker({
  step,
}: {
  step: Extract<BookingStep, { step: "service" }>;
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
        {bookingPage.headings.service}
      </h2>
      {bookableCategories().map(({ category, services }) => (
        <div key={category.id} className="mt-8">
          <h3 className="text-xs tracking-[0.22em] text-gold uppercase">
            {category.name}
          </h3>
          <ul className="mt-2 border-t border-line">
            {services.map((service) => (
              <li key={service.id} className="border-b border-line">
                <Link
                  href={bookingHref({ service: service.id })}
                  className={`flex min-h-14 items-baseline justify-between gap-4 py-3 hover:text-gold ${focusRing}`}
                >
                  <span className="font-serif text-xl leading-tight font-medium lining-nums">
                    <ServiceName name={service.name} />
                  </span>
                  <span className="shrink-0 text-sm whitespace-nowrap text-ink">
                    <PriceTag price={service.price} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
