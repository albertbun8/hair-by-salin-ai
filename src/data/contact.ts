// The contact form in the Visit band (PLAN.md step 19). Wording approved by
// the developer on 2026-12-07.
export const contact = {
  title: "Send a message",
  intro:
    "Questions about a service or a colour consultation? Salin will get back to you.",
  fields: {
    firstName: { label: "First name", autoComplete: "given-name" },
    lastName: { label: "Last name", autoComplete: "family-name" },
    email: { label: "Email", autoComplete: "email" },
    phone: { label: "Phone", autoComplete: "tel", optional: "(optional)" },
    message: { label: "Message" },
  },
  /** Shared by the browser checks (`maxLength`) and the server. */
  maxLength: {
    firstName: 100,
    lastName: 100,
    email: 254,
    phone: 30,
    message: 5000,
  },
  honeypotLabel: "Leave this empty",
  submit: "Send",
  sending: "Sending…",
  success: "Thank you, your message was sent. Salin will get back to you soon.",
  invalid: "Please check the fields marked below.",
  // Shown when the form service is not configured or does not answer.
  failed: "Your message could not be sent. Please call",
  failedOr: "or write to",
  errors: {
    required: "Please fill in this field.",
    email: "Please enter a valid email address.",
    phone: "Please enter a valid phone number.",
    tooLong: "This is too long.",
  },
} as const;

export type ContactField = keyof typeof contact.fields;
