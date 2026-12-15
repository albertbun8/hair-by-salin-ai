// Shared by the contact form (step 19) and the booking form (step 34): the
// same rules as the `pattern` attributes in the browser.

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const phonePattern = /^[0-9+()\-.\s]{7,}$/;

/** The same patterns for the `pattern` attribute of an input. */
export const emailInputPattern = String.raw`[^\s@]+@[^\s@]+\.[^\s@]+`;
export const phoneInputPattern = String.raw`[0-9+\(\)\-.\s]{7,}`;

/**
 * A text field, trimmed. One-line fields also fold runs of spaces and line
 * breaks; `multiline` ones (a message, a note) keep them.
 */
export function readField(
  formData: FormData,
  field: string,
  multiline = false,
): string {
  const value = formData.get(field);
  if (typeof value !== "string") return "";
  return multiline ? value.trim() : value.replace(/\s+/g, " ").trim();
}
