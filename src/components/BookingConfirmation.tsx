"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { bookingPage } from "@/data/bookingPage";
import { site } from "@/data/site";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

const linkClass = `underline underline-offset-4 ${focusRing}`;

// Shown once a booking is saved (PLAN.md step 35). The Server Action redirects
// here; with JavaScript that is a client navigation, which leaves focus on
// <body> and announces only the page title (the same on every step), so the
// heading takes focus. Labels come formatted from the server page, which keeps
// the service menu out of the browser.
export default function BookingConfirmation({
  service,
  day,
  time,
}: {
  service: string;
  day: string;
  time: string;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section
      aria-labelledby="booking-confirmation-title"
      className="mt-10 border border-line bg-alt p-6 md:p-8"
    >
      <h2
        id="booking-confirmation-title"
        ref={headingRef}
        tabIndex={-1}
        className={`w-fit font-serif text-2xl font-light tracking-[0.08em] uppercase ${focusRing}`}
      >
        {bookingPage.booked.heading}
      </h2>
      <p className="mt-4">{bookingPage.booked.intro}</p>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        <dt className="text-xs tracking-[0.16em] uppercase text-muted">
          {bookingPage.steps.service}
        </dt>
        <dd>{service}</dd>
        <dt className="text-xs tracking-[0.16em] uppercase text-muted">
          {bookingPage.steps.date}
        </dt>
        <dd>{day}</dd>
        <dt className="text-xs tracking-[0.16em] uppercase text-muted">
          {bookingPage.steps.time}
        </dt>
        <dd>{time}</dd>
      </dl>
      <p className="mt-6">{bookingPage.booked.email}</p>
      <p className="mt-6 text-sm">
        {bookingPage.booked.change}{" "}
        <a href={site.phoneHref} className={`whitespace-nowrap ${linkClass}`}>
          {site.phone}
        </a>
        .
      </p>
      <p className="mt-6">
        <Link
          href="/"
          className={`inline-flex min-h-11 items-center text-xs font-medium tracking-[0.22em] uppercase ${linkClass}`}
        >
          {bookingPage.booked.home}
        </Link>
      </p>
    </section>
  );
}
