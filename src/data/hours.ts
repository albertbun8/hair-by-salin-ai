export type Day =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export type WorkingDay = {
  dayOfWeek: Day;
  /** Whether Salin usually takes appointments that day. */
  working: boolean;
};

// TODO: confirm with Salin. Usual working days given by the developer on
// 2026-12-06 ("mainly Tuesday, Wednesday, Friday and Saturday"). Times are not
// published; live availability comes with booking (PLAN.md steps 22 and 33).
export const workingDays: WorkingDay[] = [
  { dayOfWeek: "Monday", working: false },
  { dayOfWeek: "Tuesday", working: true },
  { dayOfWeek: "Wednesday", working: true },
  { dayOfWeek: "Thursday", working: false },
  { dayOfWeek: "Friday", working: true },
  { dayOfWeek: "Saturday", working: true },
  { dayOfWeek: "Sunday", working: false },
];
