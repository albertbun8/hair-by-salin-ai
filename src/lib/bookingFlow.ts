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
// (PLAN.md step 34): ?service=<id>&date=<YYYY-MM-DD>&time=<HH:MM>&page=<n>.
// Pure, so it is unit tested; the page reads the database and renders.

export type BookableService = {
  service: Service;
  category: ServiceCategory;
  durationMinutes: number;
};

export type OpenDay = { date: string; slots: Date[] };

export type BusyTimes = { bookings: TimeRange[]; blockedTimes: TimeRange[] };

export type FlowContext = BusyTimes & {
  now: Date;
  daysPerPage: number;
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
      days: OpenDay[];
      page: number;
      pageCount: number;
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
  page?: string;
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
    page: first("page"),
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
  }: Omit<FlowContext, "daysPerPage" | "findService">,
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

  const days = openDays(service.durationMinutes, context);
  const pageCount = Math.max(1, Math.ceil(days.length / context.daysPerPage));
  const datePage = (page: number, notice?: "dateUnavailable") => ({
    step: "date" as const,
    service,
    days: days.slice(
      (page - 1) * context.daysPerPage,
      page * context.daysPerPage,
    ),
    page,
    pageCount,
    notice,
  });

  if (!params.date) {
    const page = Number(params.page);
    const valid = Number.isInteger(page) && page >= 1 && page <= pageCount;
    return datePage(valid ? page : 1);
  }
  const day = isDate(params.date)
    ? days.find((d) => d.date === params.date)
    : undefined;
  if (!day) return datePage(1, "dateUnavailable");

  const timeZone = (context.rules ?? bookingRules).timeZone;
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

/** Link to a step of /booking with these choices. */
export function bookingHref(params: BookingParams): string {
  const query = new URLSearchParams();
  for (const key of ["service", "date", "time", "page"] as const) {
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
