"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { requestBooking, type BookingState } from "@/app/actions/booking";
import { bookingPage, type BookingField } from "@/data/booking";
import { site } from "@/data/site";
import { bookingHref } from "@/lib/bookingFlow";
import { emailInputPattern, phoneInputPattern } from "@/lib/formFields";

const initialState: BookingState = { status: "idle" };

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

const labelClass = "text-xs tracking-[0.16em] uppercase";

const inputClass = `mt-2 block w-full min-h-11 border border-line bg-alt px-3 text-base text-ink aria-invalid:border-2 aria-invalid:border-gold ${focusRing}`;

const linkClass = `underline underline-offset-4 ${focusRing}`;

// Step 4: the visitor's details. Same pattern as the contact form: uncontrolled
// fields and a Server Action, so it works without JavaScript; the chosen
// service, day and time travel in hidden fields and are checked again.
export default function BookingDetailsForm({
  service,
  date,
  time,
}: {
  service: string;
  date: string;
  time: string;
}) {
  const [state, formAction, pending] = useActionState(
    requestBooking,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  // After a refused submit, focus the first field with an error.
  useEffect(() => {
    if (state.status !== "invalid") return;
    formRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [state]);

  function field(name: BookingField, type = "text", pattern?: string) {
    const meta = bookingPage.fields[name];
    const error = state.errors?.[name];
    return (
      <div>
        <label htmlFor={`booking-${name}`} className={labelClass}>
          {meta.label}
        </label>
        <input
          id={`booking-${name}`}
          name={name}
          type={type}
          required
          maxLength={bookingPage.maxLength[name]}
          pattern={pattern}
          autoComplete={"autoComplete" in meta ? meta.autoComplete : undefined}
          defaultValue={state.values?.[name]}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `booking-${name}-error` : undefined}
          className={inputClass}
        />
        {error && (
          <p id={`booking-${name}-error`} className="mt-1 text-sm font-medium">
            {error}
          </p>
        )}
      </div>
    );
  }

  const noteError = state.errors?.note;
  const phoneLink = (
    <a href={site.phoneHref} className={linkClass}>
      {site.phone}
    </a>
  );

  return (
    <section aria-labelledby="booking-step-title">
      <h2
        id="booking-step-title"
        className="font-serif text-2xl font-light tracking-[0.08em] uppercase"
      >
        {bookingPage.headings.details}
      </h2>

      <form
        ref={formRef}
        action={formAction}
        aria-labelledby="booking-step-title"
        className="mt-6 grid gap-6"
      >
        <input type="hidden" name="service" value={service} />
        <input type="hidden" name="date" value={date} />
        <input type="hidden" name="time" value={time} />

        <div className="grid gap-6 sm:grid-cols-2">
          {field("firstName")}
          {field("lastName")}
          {field("email", "email", emailInputPattern)}
          {field("phone", "tel", phoneInputPattern)}
        </div>

        <div>
          <label htmlFor="booking-note" className={labelClass}>
            {bookingPage.fields.note.label}
            <span className="tracking-normal normal-case">
              {" "}
              {bookingPage.fields.note.optional}
            </span>
          </label>
          <textarea
            id="booking-note"
            name="note"
            rows={3}
            maxLength={bookingPage.maxLength.note}
            defaultValue={state.values?.note}
            aria-invalid={noteError ? true : undefined}
            aria-describedby={noteError ? "booking-note-error" : undefined}
            className={`${inputClass} resize-y py-2`}
          />
          {noteError && (
            <p id="booking-note-error" className="mt-1 text-sm font-medium">
              {noteError}
            </p>
          )}
        </div>

        <div className="border border-line bg-alt p-4">
          <p className="text-xs tracking-[0.16em] uppercase">
            {bookingPage.policy.title}{" "}
            <span className="text-gold">({bookingPage.policy.label})</span>
          </p>
          <p className="mt-2 text-sm text-muted">{bookingPage.policy.text}</p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="submit"
            disabled={pending}
            className={`inline-flex min-h-12 items-center bg-ink px-7 text-xs font-medium tracking-[0.22em] text-bg uppercase hover:opacity-90 disabled:opacity-60 ${focusRing}`}
          >
            {pending ? bookingPage.sending : bookingPage.submit}
          </button>

          <p role="status" className="text-sm font-medium">
            {state.status === "invalid" && bookingPage.invalid}
            {state.status === "notOpen" && (
              <>
                {bookingPage.notOpen} {phoneLink}.
              </>
            )}
            {state.status === "unavailable" && (
              <>
                {bookingPage.unavailable}{" "}
                <Link
                  href={bookingHref({ service, date })}
                  className={linkClass}
                >
                  {bookingPage.chooseAnother}
                </Link>
              </>
            )}
            {state.status === "failed" && (
              <>
                {bookingPage.failed} {phoneLink}.
              </>
            )}
          </p>
        </div>
      </form>
    </section>
  );
}
