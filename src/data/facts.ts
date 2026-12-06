// The three facts under the hero (design demo).
import { site } from "@/data/site";

export const factsLabel = "At a glance";

export type Fact = { value: string; label: string };

export const facts: Fact[] = [
  { value: `${site.yearsExperience}+`, label: "Years of experience" },
  { value: "Blonding", label: "Specialist" },
  // TODO: placeholder. From the design demo, inferred from the private studio;
  // to be confirmed by Salin.
  { value: "One-on-one", label: "Every appointment" },
];
