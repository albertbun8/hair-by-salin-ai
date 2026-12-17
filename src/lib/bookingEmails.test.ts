import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  clientConfirmationEmail,
  salonNotificationEmail,
  sendBookingEmails,
  type SavedBooking,
} from "./bookingEmails.ts";
import type { ClientDetails } from "./bookingSave.ts";
import { readEmailConfig, sendEmail, type Fetch } from "./email.ts";

const booking: SavedBooking = {
  id: "0b6c3f9e-6f0a-4d2b-9a57-3c1e2f4a5b6c",
  serviceName: "Cut",
  date: "2027-01-05",
  time: "10:30",
};
const ana: ClientDetails = {
  firstName: "Ana",
  lastName: "Lee",
  email: "ana@example.com",
  phone: "613 555 0100",
  note: "",
};
const config = {
  apiKey: "re_test",
  from: "Hair by Salin <onboarding@resend.dev>",
  notifyTo: "salon@example.com",
};

type Call = { url: string; init: RequestInit };

/** A fetch that records each call and answers with `status`. */
function fakeFetch(status = 200, calls: Call[] = []) {
  const fn: Fetch = async (url, init) => {
    calls.push({ url: String(url), init: init ?? {} });
    return new Response(status === 200 ? '{"id":"x"}' : "refused", {
      status,
    });
  };
  return { fn, calls };
}

/** Runs `fn` with console.error captured. */
async function captureErrors(fn: () => Promise<void>): Promise<string[]> {
  const logged: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => {
    logged.push(args.map(String).join(" "));
  };
  try {
    await fn();
  } finally {
    console.error = original;
  }
  return logged;
}

describe("readEmailConfig", () => {
  test("reads the three variables", () => {
    assert.deepEqual(
      readEmailConfig({
        RESEND_API_KEY: " re_test ",
        EMAIL_FROM: config.from,
        BOOKING_NOTIFY_EMAIL: "salon@example.com",
      }),
      config,
    );
  });

  test("is null without the key or the sender", () => {
    assert.equal(readEmailConfig({ EMAIL_FROM: config.from }), null);
    assert.equal(readEmailConfig({ RESEND_API_KEY: "re_test" }), null);
    assert.equal(readEmailConfig({ RESEND_API_KEY: "", EMAIL_FROM: "" }), null);
  });

  test("works without a notify address", () => {
    const read = readEmailConfig({
      RESEND_API_KEY: "re_test",
      EMAIL_FROM: config.from,
    });
    assert.equal(read?.notifyTo, null);
  });
});

describe("sendEmail", () => {
  test("posts the message to Resend", async () => {
    const { fn, calls } = fakeFetch();
    await sendEmail(
      {
        to: "ana@example.com",
        subject: "Hi",
        text: "Body",
        replyTo: "salon@example.com",
        idempotencyKey: "key-1",
      },
      config,
      fn,
    );
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, "https://api.resend.com/emails");
    assert.equal(calls[0].init.method, "POST");
    const headers = calls[0].init.headers as Record<string, string>;
    assert.equal(headers.Authorization, "Bearer re_test");
    assert.equal(headers["Idempotency-Key"], "key-1");
    assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
      from: config.from,
      to: ["ana@example.com"],
      subject: "Hi",
      text: "Body",
      reply_to: "salon@example.com",
    });
  });

  test("throws when Resend refuses", async () => {
    const { fn } = fakeFetch(403);
    await assert.rejects(
      sendEmail({ to: "a@example.com", subject: "s", text: "t" }, config, fn),
      /Resend answered 403: refused/,
    );
  });
});

describe("clientConfirmationEmail", () => {
  test("gives the service, day, time, address and phone", () => {
    const email = clientConfirmationEmail(booking, ana);
    assert.equal(email.to, "ana@example.com");
    assert.equal(
      email.subject,
      "Your appointment with Hair by Salin: Tuesday, January 5, 2027 at 10:30 am",
    );
    assert.match(email.text, /^Hi Ana,/);
    assert.match(email.text, /Service: Cut/);
    assert.match(email.text, /Date: Tuesday, January 5, 2027/);
    assert.match(email.text, /Time: 10:30 am/);
    assert.match(
      email.text,
      /Where: 471 Terry Fox Drive, Unit 60, Kanata, ON K2T 0A3 \(located in Visualize Hair Concept\)\n/,
    );
    assert.match(email.text, /\(613\) 863-6687/);
    assert.equal(email.replyTo, undefined);
    assert.equal(email.idempotencyKey, `booking-${booking.id}-client`);
  });
});

describe("salonNotificationEmail", () => {
  test("gives the booking and the client's details", () => {
    const email = salonNotificationEmail(
      booking,
      { ...ana, note: "Curly hair" },
      "salon@example.com",
    );
    assert.equal(email.to, "salon@example.com");
    assert.equal(
      email.subject,
      "New booking: Cut, Tuesday, January 5, 2027 at 10:30 am",
    );
    assert.match(email.text, /Client: Ana Lee/);
    assert.match(email.text, /Email: ana@example.com/);
    assert.match(email.text, /Phone: 613 555 0100/);
    assert.match(email.text, /Note: Curly hair/);
    assert.equal(email.replyTo, "ana@example.com");
    assert.equal(email.idempotencyKey, `booking-${booking.id}-salon`);
  });

  test("leaves out an empty note", () => {
    const email = salonNotificationEmail(booking, ana, "salon@example.com");
    assert.doesNotMatch(email.text, /Note:/);
  });
});

describe("sendBookingEmails", () => {
  test("sends the confirmation and the notice", async () => {
    const { fn, calls } = fakeFetch();
    await sendBookingEmails(booking, ana, { config, fetchFn: fn });
    const to = calls.map((c) => JSON.parse(String(c.init.body)).to[0]);
    assert.deepEqual(to.sort(), ["ana@example.com", "salon@example.com"]);
  });

  test("sends only the confirmation without a notify address", async () => {
    const { fn, calls } = fakeFetch();
    const logged = await captureErrors(() =>
      sendBookingEmails(booking, ana, {
        config: { ...config, notifyTo: null },
        fetchFn: fn,
      }),
    );
    assert.equal(calls.length, 1);
    assert.match(logged[0], /BOOKING_NOTIFY_EMAIL is not set/);
  });

  test("sends nothing and logs without a config", async () => {
    const { fn, calls } = fakeFetch();
    const logged = await captureErrors(() =>
      sendBookingEmails(booking, ana, { config: null, fetchFn: fn }),
    );
    assert.equal(calls.length, 0);
    assert.match(logged[0], /RESEND_API_KEY or EMAIL_FROM is not set/);
  });

  test("never throws when Resend refuses, and logs no address", async () => {
    const { fn } = fakeFetch(500);
    const logged = await captureErrors(() =>
      sendBookingEmails(booking, ana, { config, fetchFn: fn }),
    );
    assert.equal(logged.length, 2);
    for (const line of logged) {
      assert.match(line, new RegExp(booking.id));
      assert.doesNotMatch(line, /ana@example.com/);
    }
  });

  test("never throws when Resend cannot be reached", async () => {
    const fn: Fetch = async () => {
      throw new TypeError("fetch failed");
    };
    const logged = await captureErrors(() =>
      sendBookingEmails(booking, ana, { config, fetchFn: fn }),
    );
    assert.equal(logged.length, 2);
  });
});
