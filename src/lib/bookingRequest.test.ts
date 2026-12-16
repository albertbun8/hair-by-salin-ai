import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { checkBookingRequest, type SaveRequest } from "./bookingRequest.ts";
import type { SaveResult } from "./bookingSave.ts";
import { readField } from "./formFields.ts";

// Saving itself (the re-check, clients, double booking) is tested against a
// real Postgres in bookingSave.test.ts; here `save` is a fake.

const booked: SaveResult = {
  status: "booked",
  service: "cut",
  date: "2027-01-05",
  time: "10:30",
};

function fakeSave(result: SaveResult = booked) {
  const calls: Parameters<SaveRequest>[] = [];
  const save: SaveRequest = async (...args) => {
    calls.push(args);
    return result;
  };
  return { save, calls };
}

function form(fields: Record<string, string> = {}) {
  const data = new FormData();
  const all = {
    service: "cut",
    date: "2027-01-05",
    time: "10:30",
    firstName: "Ana",
    lastName: "Lee",
    email: "ana@example.com",
    phone: "613 555 0100",
    note: "",
    ...fields,
  };
  for (const [key, value] of Object.entries(all)) data.set(key, value);
  return data;
}

describe("checkBookingRequest", () => {
  test("saves a valid request and returns what was booked", async () => {
    const { save, calls } = fakeSave();
    const state = await checkBookingRequest(
      form({ firstName: "  Ana ", note: " Curly hair \n please " }),
      save,
    );
    assert.equal(state.status, "booked");
    assert.deepEqual(state.booking, {
      service: "cut",
      date: "2027-01-05",
      time: "10:30",
    });
    assert.deepEqual(calls, [
      [
        { service: "cut", date: "2027-01-05", time: "10:30" },
        {
          firstName: "Ana",
          lastName: "Lee",
          email: "ana@example.com",
          phone: "613 555 0100",
          note: "Curly hair \n please",
        },
      ],
    ]);
  });

  test("refuses missing, malformed and too long fields, without saving", async () => {
    const { save, calls } = fakeSave();
    const state = await checkBookingRequest(
      form({
        firstName: "  ",
        email: "ana@",
        phone: "12",
        lastName: "x".repeat(101),
      }),
      save,
    );
    assert.equal(state.status, "invalid");
    assert.deepEqual(Object.keys(state.errors ?? {}).sort(), [
      "email",
      "firstName",
      "lastName",
      "phone",
    ]);
    assert.equal(calls.length, 0);
  });

  test("keeps the fields when the time is no longer free", async () => {
    const { save } = fakeSave({ status: "unavailable" });
    const state = await checkBookingRequest(form(), save);
    assert.equal(state.status, "unavailable");
    assert.equal(state.values?.email, "ana@example.com");
    assert.equal(state.booking, undefined);
  });

  test("reports a database failure", async () => {
    const original = console.error;
    console.error = () => {};
    try {
      const state = await checkBookingRequest(form(), async () => {
        throw new Error("down");
      });
      assert.equal(state.status, "failed");
      assert.equal(state.values?.firstName, "Ana");
    } finally {
      console.error = original;
    }
  });
});

describe("readField", () => {
  test("trims and folds spaces, except in multiline fields", () => {
    const data = new FormData();
    data.set("name", "  Ana \n  Lee ");
    data.set("note", "  line one\n\nline two  ");
    assert.equal(readField(data, "name"), "Ana Lee");
    assert.equal(readField(data, "note", true), "line one\n\nline two");
    assert.equal(readField(data, "missing"), "");
  });
});
