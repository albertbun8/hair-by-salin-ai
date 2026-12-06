// The three facts under the hero (design demo).
import { site } from "@/data/site";

export const factsLabel = "At a glance";

export type Fact = { value: string; label: string };

export const facts: Fact[] = [
  { value: `${site.yearsExperience}+`, label: "Years of experience" },
  { value: "Blonding", label: "Specialist" },
  // Confirmed by Salin's bio on Vagaro: "a personalized, one-on-one experience".
  { value: "One-on-one", label: "Every appointment" },
];
