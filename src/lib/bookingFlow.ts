import { bookingRules, getServiceDuration } from "../data/booking.ts";
import { openingHours, type OpeningHours } from "../data/hours.ts";
import {
  serviceCategories,
  type Service,
  type ServiceCategory,
} from "../data/services.ts";
import {
  addDays,
  getAvailableSlots,
  isDate,
  localDate,
  localTime,
  type TimeRange,
} from "./availability.ts";

// Which step of the booking flow on /booking to show, from the URL
// (PLAN.md steps 34, 34b): ?service=<id>&month=<YYYY-MM>&date=<YYYY-MM-DD>
// &time=<HH:MM>, plus &booked=1 for the confirmation (step 35).
// Pure, so it is unit tested; the page reads the database and renders.

export type BookableService = {
  service: Service;
  category: ServiceCategory;
  durationMinutes: number;
};

export type OpenDay = { date: string; slots: Date[] };

export type CalendarDay = { date: string; open: boolean };

export type BusyTimes = { bookings: TimeRange[]; blockedTimes: TimeRange[] };

export type FlowContext = BusyTimes & {
  now: Date;
  /** Defaults to the real menu; tests pass their own services. */
  findService?: (id: string) => BookableService | null;
  rules?: typeof bookingRules;
  hours?: OpeningHours[];
};

export type BookingStep =
  | { step: "service"; notice?: "unknownService" }
  | {
      step: "date";
      service: BookableService;
      /** "YYYY-MM" shown, and the months before and after it, if any. */
      month: string;
      previousMonth: string | null;
      nextMonth: string | null;
      /** Weeks from Sunday; `null` pads the days outside the month. */
      weeks: (CalendarDay | null)[][];
      /** Whether any day of the booking window is open. */
      anyOpen: boolean;
      notice?: "dateUnavailable";
    }
  | {
      step: "time";
      service: BookableService;
      date: string;
      slots: Date[];
      notice?: "timeUnavailable";
    }
  | {
      step: "details";
      service: BookableService;
      date: string;
      time: string;
      startsAt: Date;
    };

export type BookingParams = {
  service?: string;
  date?: string;
  time?: string;
  month?: string;
  /** "1" once the booking is saved (step 35). */
  booked?: string;
};

/** The first value of each parameter we use; repeated ones are ignored. */
export function readParams(
  raw: Record<string, string | string[] | undefined>,
): BookingParams {
  const first = (key: string) => {
    const value = raw[key];
    return Array.isArray(value) ? value[0] : value;
  };
  return {
    service: first("service"),
    date: first("date"),
    time: first("time"),
    month: first("month"),
    booked: first("booked"),
  };
}

/** Categories with the services that can be booked on their own. */
export function bookableCategories(): {
  category: ServiceCategory;
  services: Service[];
}[] {
  return serviceCategories
    .map((category) => ({
      category,
      services: category.services.filter(
        (s) => getServiceDuration(s.id) !== null,
      ),
    }))
    .filter((c) => c.services.length > 0);
}

export function findBookableService(id: string): BookableService | null {
  for (const category of serviceCategories) {
    const service = category.services.find((s) => s.id === id);
    if (!service) continue;
    const durationMinutes = getServiceDuration(id);
    return durationMinutes === null
      ? null
      : { service, category, durationMinutes };
  }
  return null;
}

/** Every day of the booking window with at least one free start time. */
export function openDays(
  durationMinutes: number,
  {
    bookings,
    blockedTimes,
    now,
    rules = bookingRules,
    hours = openingHours,
  }: Omit<FlowContext, "findService">,
): OpenDay[] {
  const today = localDate(now, rules.timeZone);
  const days: OpenDay[] = [];
  for (let i = 0; i <= rules.maxDaysAhead; i++) {
    const date = addDays(today, i);
    const slots = getAvailableSlots({
      date,
      durationMinutes,
      bookings,
      blockedTimes,
      now,
      rules,
      hours,
    });
    if (slots.length > 0) days.push({ date, slots });
  }
  return days;
}

export function resolveStep(
  params: BookingParams,
  context: FlowContext,
): BookingStep {
  if (!params.service) return { step: "service" };
  const service = (context.findService ?? findBookableService)(params.service);
  if (!service) return { step: "service", notice: "unknownService" };

  const rules = context.rules ?? bookingRules;
  const days = openDays(service.durationMinutes, context);
  // Months the booking window touches, from today's to its last day's.
  const today = localDate(context.now, rules.timeZone);
  const firstMonth = today.slice(0, 7);
  const lastMonth = addDays(today, rules.maxDaysAhead).slice(0, 7);
  const calendar = (month?: string, notice?: "dateUnavailable") => {
    const valid =
      month !== undefined &&
      // A real month: 2026-13 would sort inside a December-to-February window.
      /^\d{4}-(0[1-9]|1[0-2])$/.test(month) &&
      month >= firstMonth &&
      month <= lastMonth;
    // By default, the month of the first open day.
    const shown = valid ? month : (days[0]?.date.slice(0, 7) ?? firstMonth);
    return {
      step: "date" as const,
      service,
      month: shown,
      previousMonth: shown > firstMonth ? addMonths(shown, -1) : null,
      nextMonth: shown < lastMonth ? addMonths(shown, 1) : null,
      weeks: calendarWeeks(shown, new Set(days.map((d) => d.date))),
      anyOpen: days.length > 0,
      notice,
    };
  };

  if (!params.date) return calendar(params.month);
  const day = isDate(params.date)
    ? days.find((d) => d.date === params.date)
    : undefined;
  if (!day) return calendar(undefined, "dateUnavailable");

  const timeZone = rules.timeZone;
  if (!params.time) {
    return { step: "time", service, date: day.date, slots: day.slots };
  }
  const startsAt = day.slots.find(
    (slot) => localTime(slot, timeZone) === params.time,
  );
  if (!startsAt) {
    return {
      step: "time",
      service,
      date: day.date,
      slots: day.slots,
      notice: "timeUnavailable",
    };
  }
  return {
    step: "details",
    service,
    date: day.date,
    time: params.time,
    startsAt,
  };
}

export type Confirmation = {
  service: BookableService;
  date: string;
  time: string;
};

/**
 * The confirmation shown after a booking is saved (step 35): the Server Action
 * redirects to the chosen service, day and time with `booked=1`. Read from the
 * URL, not the database, so only well-formed values are shown; `null` when it
 * is not a confirmation.
 */
export function resolveConfirmation(
  params: BookingParams,
  findService: (id: string) => BookableService | null = findBookableService,
): Confirmation | null {
  if (params.booked !== "1") return null;
  const { date, time } = params;
  if (
    !date ||
    !isDate(date) ||
    !time ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
  ) {
    return null;
  }
  const service = params.service ? findService(params.service) : null;
  return service ? { service, date, time } : null;
}

/** Link to a step of /booking with these choices. */
export function bookingHref(params: BookingParams): string {
  const query = new URLSearchParams();
  for (const key of ["service", "month", "date", "time", "booked"] as const) {
    const value = params[key];
    if (value) query.set(key, value);
  }
  const search = query.toString();
  return search ? `/booking?${search}` : "/booking";
}

/** "Tuesday, January 5" for "2027-01-05". */
export function formatDay(
  date: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    month: "long",
    day: "numeric",
  },
): string {
  // Noon UTC is the same calendar day in every zone we format it in (UTC).
  return new Intl.DateTimeFormat("en-US", {
    ...options,
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

/** "YYYY-MM" `months` months after `month` (before, if negative). */
export function addMonths(month: string, months: number): string {
  const [year, m] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, m - 1 + months, 1));
  return date.toISOString().slice(0, 7);
}

/**
 * The days of a "YYYY-MM" month in weeks from Sunday (developer, 2026-12-14),
 * padded with `null` before the 1st and after the last day.
 */
export function calendarWeeks(
  month: string,
  openDates: Set<string>,
): (CalendarDay | null)[][] {
  const [year, m] = month.split("-").map(Number);
  const firstWeekday = new Date(Date.UTC(year, m - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const cells: (CalendarDay | null)[] = Array(firstWeekday).fill(null);
  for (let day = 1; day <= length; day++) {
    const date = `${month}-${String(day).padStart(2, "0")}`;
    cells.push({ date, open: openDates.has(date) });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (CalendarDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/**
 * Links back to the steps already passed (step 34c), keeping the choices made
 * before each one; `null` for the current step and the ones after it.
 */
export function stepLinks(
  step: BookingStep,
): Record<BookingStep["step"], string | null> {
  const links: Record<BookingStep["step"], string | null> = {
    service: null,
    date: null,
    time: null,
    details: null,
  };
  if (step.step === "service") return links;
  links.service = bookingHref({});
  if (step.step === "date") return links;
  const service = step.service.service.id;
  links.date = bookingHref({ service, month: step.date.slice(0, 7) });
  if (step.step === "time") return links;
  links.time = bookingHref({ service, date: step.date });
  return links;
}
