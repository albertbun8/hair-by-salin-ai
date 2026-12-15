"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendContact, type ContactState } from "@/app/actions/contact";
import { contact, type ContactField } from "@/data/contact";
import { site } from "@/data/site";
import { emailInputPattern, phoneInputPattern } from "@/lib/formFields";

const initialState: ContactState = { status: "idle" };

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-onband";

const labelClass = "text-xs tracking-[0.16em] uppercase";

const inputClass = `mt-2 block w-full min-h-11 border border-onband/70 bg-transparent px-3 text-base text-onband aria-invalid:border-2 aria-invalid:border-onband ${focusRing}`;

// Uncontrolled fields and a Server Action (the Next.js forms guide): it works
// without JavaScript too. React resets the form after each submit, so the
// fields take back what was sent (`defaultValue`) when there is an error.
export default function ContactForm({ labelledBy }: { labelledBy: string }) {
  const [state, formAction, pending] = useActionState(
    sendContact,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  // After a refused submit, put focus on the first field with an error, so
  // its message is read out (the status line alone says only "check below").
  useEffect(() => {
    if (state.status !== "invalid") return;
    formRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [state]);

  function field(name: ContactField, type = "text", pattern?: string) {
    const meta = contact.fields[name];
    const error = state.errors?.[name];
    const optional = "optional" in meta ? meta.optional : null;
    return (
      <div>
        <label htmlFor={`contact-${name}`} className={labelClass}>
          {meta.label}
          {optional && (
            <span className="tracking-normal normal-case"> {optional}</span>
          )}
        </label>
        <input
          id={`contact-${name}`}
          name={name}
          type={type}
          required={!optional}
          maxLength={contact.maxLength[name]}
          pattern={pattern}
          autoComplete={"autoComplete" in meta ? meta.autoComplete : undefined}
          defaultValue={state.values?.[name]}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `contact-${name}-error` : undefined}
          className={inputClass}
        />
        {error && (
          <p id={`contact-${name}-error`} className="mt-1 text-sm font-medium">
            {error}
          </p>
        )}
      </div>
    );
  }

  const messageError = state.errors?.message;

  return (
    <form
      ref={formRef}
      action={formAction}
      aria-labelledby={labelledBy}
      className="grid gap-6"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        {field("firstName")}
        {field("lastName")}
        {field("email", "email", emailInputPattern)}
        {field("phone", "tel", phoneInputPattern)}
      </div>

      <div>
        <label htmlFor="contact-message" className={labelClass}>
          {contact.fields.message.label}
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          maxLength={contact.maxLength.message}
          defaultValue={state.values?.message}
          aria-invalid={messageError ? true : undefined}
          aria-describedby={messageError ? "contact-message-error" : undefined}
          className={`${inputClass} resize-y py-2`}
        />
        {messageError && (
          <p id="contact-message-error" className="mt-1 text-sm font-medium">
            {messageError}
          </p>
        )}
      </div>

      {/* Honeypot (Formspree's name): hidden from people, filled by bots. */}
      <div aria-hidden="true" className="hidden">
        <label>
          {contact.honeypotLabel}
          <input name="_gotcha" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="submit"
          disabled={pending}
          className={`inline-flex min-h-12 items-center bg-onband px-7 text-xs font-medium tracking-[0.22em] text-band uppercase hover:opacity-90 disabled:opacity-60 ${focusRing}`}
        >
          {pending ? contact.sending : contact.submit}
        </button>

        <p role="status" className="text-sm font-medium">
          {state.status === "success" && contact.success}
          {state.status === "invalid" && contact.invalid}
          {state.status === "failed" && (
            <>
              {contact.failed}{" "}
              <a
                href={site.phoneHref}
                className={`underline underline-offset-4 ${focusRing}`}
              >
                {site.phone}
              </a>{" "}
              {contact.failedOr}{" "}
              <a
                href={site.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`underline underline-offset-4 ${focusRing}`}
              >
                {site.instagram.handle}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              .
            </>
          )}
        </p>
      </div>
    </form>
  );
}
