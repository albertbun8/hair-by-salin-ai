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

// TODO: placeholder. Sample schedule from the twin repo; the current Vagaro
// site does not show hours yet. Replace with Salin's real schedule.
export const openingHours: OpeningHours[] = [
  { dayOfWeek: "Monday", hours: null },
  { dayOfWeek: "Tuesday", hours: { from: "10:00", to: "18:00" } },
  { dayOfWeek: "Wednesday", hours: { from: "10:00", to: "18:00" } },
  { dayOfWeek: "Thursday", hours: { from: "10:00", to: "20:00" } },
  { dayOfWeek: "Friday", hours: { from: "10:00", to: "20:00" } },
  { dayOfWeek: "Saturday", hours: { from: "09:00", to: "16:00" } },
  { dayOfWeek: "Sunday", hours: null },
];
