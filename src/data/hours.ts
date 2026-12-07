export type Day =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export type OpeningHours = {
  dayOfWeek: Day;
  /** 24-hour "HH:MM" times, or `null` when closed. */
  hours: { from: string; to: string } | null;
};

// Salin's hours, copied from the Vagaro "About Me" page on 2026-12-06
// (https://mysite.vagaro.com/hairbysalin/about-me). Live availability comes
// with booking (PLAN.md steps 22 and 33).
export const openingHours: OpeningHours[] = [
  { dayOfWeek: "Monday", hours: null },
  { dayOfWeek: "Tuesday", hours: { from: "10:00", to: "19:00" } },
  { dayOfWeek: "Wednesday", hours: { from: "09:00", to: "17:00" } },
  { dayOfWeek: "Thursday", hours: null },
  { dayOfWeek: "Friday", hours: { from: "09:00", to: "18:00" } },
  { dayOfWeek: "Saturday", hours: { from: "09:00", to: "16:00" } },
  { dayOfWeek: "Sunday", hours: null },
];

/** "09:00" → "9:00 am", "19:00" → "7:00 pm" (developer, 2026-12-07: 12-hour). */
export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const suffix = h < 12 ? "am" : "pm";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
}
