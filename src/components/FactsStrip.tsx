import { facts, factsLabel } from "@/data/facts";

export default function FactsStrip() {
  return (
    <section
      id="facts"
      aria-label={factsLabel}
      className="scroll-mt-4 border-b border-line"
    >
      <ul className="mx-auto grid max-w-6xl divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
        {facts.map((fact) => (
          <li key={fact.label} className="px-4 py-7 text-center md:py-8">
            <p className="font-serif text-4xl leading-tight text-gold lining-nums">
              {fact.value}
            </p>
            <p className="mt-1.5 text-[0.6875rem] tracking-[0.22em] text-muted uppercase">
              {fact.label}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
