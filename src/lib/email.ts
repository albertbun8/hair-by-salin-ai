// Sending email through Resend's REST API (PLAN.md step 36), with plain
// fetch: no SDK. Server only: the API key never reaches the browser.
// Relative imports only, so `node --test` can load it.

export type EmailConfig = {
  /** RESEND_API_KEY */
  apiKey: string;
  /** EMAIL_FROM, e.g. "Hair by Salin <onboarding@resend.dev>". */
  from: string;
  /** BOOKING_NOTIFY_EMAIL: who is told about each new booking. */
  notifyTo: string | null;
};

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
  /**
   * Resend's Idempotency-Key: the same key within 24 hours is sent once, so
   * a retried request does not send the email twice.
   */
  idempotencyKey?: string;
};

export type Fetch = typeof fetch;

const endpoint = "https://api.resend.com/emails";

/**
 * The email settings from the environment, or `null` if the key or the
 * sender is missing (then nothing is sent, and the caller logs why).
 */
export function readEmailConfig(
  env: Record<string, string | undefined> = process.env,
): EmailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.EMAIL_FROM?.trim();
  if (!apiKey || !from) return null;
  return { apiKey, from, notifyTo: env.BOOKING_NOTIFY_EMAIL?.trim() || null };
}

/** Sends one email; throws if Resend refuses it or cannot be reached. */
export async function sendEmail(
  message: EmailMessage,
  config: Pick<EmailConfig, "apiKey" | "from">,
  fetchFn: Fetch = fetch,
): Promise<void> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${config.apiKey}`,
    "Content-Type": "application/json",
  };
  if (message.idempotencyKey) {
    headers["Idempotency-Key"] = message.idempotencyKey;
  }
  const response = await fetchFn(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      from: config.from,
      to: [message.to],
      subject: message.subject,
      text: message.text,
      reply_to: message.replyTo,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    // Resend's error body says why (e.g. an unverified domain).
    const reason = await response.text().catch(() => "");
    throw new Error(`Resend answered ${response.status}: ${reason}`);
  }
}
