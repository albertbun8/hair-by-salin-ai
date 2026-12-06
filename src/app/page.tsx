import FactsStrip from "@/components/FactsStrip";
import Hero from "@/components/Hero";

// Home page. The other sections arrive in PLAN.md steps 13 to 19.
export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
      <FactsStrip />
    </main>
  );
}
