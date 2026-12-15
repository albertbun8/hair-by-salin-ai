import { bookingRules } from "../data/booking.ts";
import { openingHours, type Day, type OpeningHours } from "../data/hours.ts";

// Which start times are free on a given day (PLAN.md step 33). Pure: the
// caller passes the confirmed bookings and blocked times around that day
// (read from the database in step 35, which checks again in a transaction).

export type TimeRange = { startsAt: Date; endsAt: Date };

export type SlotQuery = {
  /** Local date in `rules.timeZone`, "YYYY-MM-DD". */
  date: string;
  durationMinutes: number;
  /** Confirmed bookings only; cancelled ones free their slot. */
  bookings: TimeRange[];
  blockedTimes: TimeRange[];
  now: Date;
  rules?: typeof bookingRules;
  hours?: OpeningHours[];
};

const MINUTE = 60_000;
const DAY_NAMES: Day[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/** Start times (as instants) at which a booking of this length fits. */
export function getAvailableSlots({
  date,
  durationMinutes,
  bookings,
  blockedTimes,
  now,
  rules = bookingRules,
  hours = openingHours,
}: SlotQuery): Date[] {
  const day = parseDate(date);
  if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
    throw new RangeError(`Invalid duration: ${durationMinutes}`);
  }

  // Booking window, counted in local calendar days. Past days would also
  // fail the notice check below; `daysAhead < 0` just skips them early.
  const today = parseDate(localDate(now, rules.timeZone));
  const daysAhead = (day.utcNoon - today.utcNoon) / (24 * 60 * MINUTE);
  if (daysAhead < 0 || daysAhead > rules.maxDaysAhead) return [];

  const dayName = DAY_NAMES[new Date(day.utcNoon).getUTCDay()];
  const open = hours.find((h) => h.dayOfWeek === dayName)?.hours;
  if (!open) return [];

  const opensAt = zonedTime(day, open.from, rules.timeZone);
  const closesAt = zonedTime(day, open.to, rules.timeZone);
  const earliest = now.getTime() + rules.minNoticeHours * 60 * MINUTE;
  const length = durationMinutes * MINUTE;
  const buffer = rules.bufferMinutes * MINUTE;

  const slots: Date[] = [];
  for (
    let start = opensAt;
    start + length <= closesAt;
    start += rules.slotStepMinutes * MINUTE
  ) {
    const end = start + length;
    if (start < earliest) continue;
    // Keep `buffer` free on both sides of every other booking.
    const clashesWithBooking = bookings.some(
      (b) =>
        start < b.endsAt.getTime() + buffer &&
        b.startsAt.getTime() < end + buffer,
    );
    if (clashesWithBooking) continue;
    const clashesWithBlock = blockedTimes.some(
      (b) => start < b.endsAt.getTime() && b.startsAt.getTime() < end,
    );
    if (clashesWithBlock) continue;
    slots.push(new Date(start));
  }
  return slots;
}

type CalendarDay = {
  year: number;
  month: number;
  day: number;
  utcNoon: number;
};

function parseDate(date: string): CalendarDay {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (match) {
    const [year, month, day] = match.slice(1).map(Number);
    const utcNoon = Date.UTC(year, month - 1, day, 12);
    // Rejects 2027-02-30 and the like, which Date.UTC would roll over.
    if (new Date(utcNoon).getUTCDate() === day) {
      return { year, month, day, utcNoon };
    }
  }
  throw new RangeError(`Invalid date: ${date}`);
}

/** "YYYY-MM-DD" of an instant, in the given time zone. */
export function localDate(instant: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** 24-hour "HH:MM" of an instant, in the given time zone. */
export function localTime(instant: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(instant);
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("hour")}:${get("minute")}`;
}

/** The "YYYY-MM-DD" date `days` calendar days after `date`. */
export function addDays(date: string, days: number): string {
  const { utcNoon } = parseDate(date);
  return new Date(utcNoon + days * 24 * 60 * MINUTE).toISOString().slice(0, 10);
}

/** Whether a string is a real "YYYY-MM-DD" date. */
export function isDate(date: string): boolean {
  try {
    parseDate(date);
    return true;
  } catch {
    return false;
  }
}

/** How far the zone's wall clock is ahead of UTC at an instant, in ms. */
function zoneOffset(instant: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(instant);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value);
  const wallClock = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  return wallClock - Math.floor(instant / 1000) * 1000;
}

/** The instant (ms) of a local "HH:MM" on a calendar day, in the zone. */
function zonedTime(day: CalendarDay, time: string, timeZone: string): number {
  const [hour, minute] = time.split(":").map(Number);
  const wallClock = Date.UTC(day.year, day.month - 1, day.day, hour, minute);
  // Guess with the offset at the wall-clock time, then correct once if the
  // offset differs at the result (around a daylight saving change). A wall
  // time that happens twice (1:30 in November) gets either instant: fine
  // while opening hours stay in the daytime.
  let instant = wallClock - zoneOffset(wallClock, timeZone);
  const offset = zoneOffset(instant, timeZone);
  if (wallClock - offset !== instant) instant = wallClock - offset;
  return instant;
}
