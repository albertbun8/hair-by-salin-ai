"use server";

import { contact, type ContactField } from "@/data/contact";

export type ContactState = {
  status: "idle" | "success" | "invalid" | "failed";
  errors?: Partial<Record<ContactField, string>>;
  /** What was sent, so the fields keep it after an error. */
  values?: Partial<Record<ContactField, string>>;
};

const { maxLength } = contact;

// Same rules as the `pattern` attributes in ContactForm.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[0-9+()\-.\s]{7,}$/;

function read(formData: FormData, field: string) {
  const value = formData.get(field);
  // Trim, and fold runs of spaces and line breaks in one-line fields.
  if (typeof value !== "string") return "";
  return field === "message" ? value.trim() : value.replace(/\s+/g, " ").trim();
}

// Validates on the server (the browser checks the same rules first), then
// forwards the message to Formspree. The endpoint stays on the server:
// FORMSPREE_ENDPOINT, e.g. https://formspree.io/f/abcdwxyz.
// Formspree sees every message coming from this server, so its reCAPTCHA and
// "restrict to domain" settings must stay off. Formspree is temporary: with
// our own backend (PLAN.md step 36b) the message is stored and emailed from
// here, with a per-visitor limit and a bot check.
export async function sendContact(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  // Honeypot: a hidden field only bots fill in. Pretend it worked.
  if (read(formData, "_gotcha")) return { status: "success" };

  const values = {
    firstName: read(formData, "firstName"),
    lastName: read(formData, "lastName"),
    email: read(formData, "email"),
    phone: read(formData, "phone"),
    message: read(formData, "message"),
  } satisfies Record<ContactField, string>;

  const errors: Partial<Record<ContactField, string>> = {};
  for (const field of ["firstName", "lastName", "email", "message"] as const) {
    if (!values[field]) errors[field] = contact.errors.required;
  }
  if (values.email && !emailPattern.test(values.email)) {
    errors.email = contact.errors.email;
  }
  if (values.phone && !phonePattern.test(values.phone)) {
    errors.phone = contact.errors.phone;
  }
  for (const field of Object.keys(maxLength) as ContactField[]) {
    if (values[field].length > maxLength[field]) {
      errors[field] = contact.errors.tooLong;
    }
  }
  if (Object.keys(errors).length > 0) {
    return { status: "invalid", errors, values };
  }

  const endpoint = process.env.FORMSPREE_ENDPOINT;
  if (!endpoint) {
    console.error("FORMSPREE_ENDPOINT is not set; the message was not sent.");
    return { status: "failed", values };
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: `${values.firstName} ${values.lastName}`,
        email: values.email,
        phone: values.phone || undefined,
        message: values.message,
        _subject: `Hair by Salin website: message from ${values.firstName} ${values.lastName}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error(`Formspree answered ${response.status}.`);
      return { status: "failed", values };
    }
  } catch (error) {
    console.error("Formspree request failed:", error);
    return { status: "failed", values };
  }

  return { status: "success" };
}
