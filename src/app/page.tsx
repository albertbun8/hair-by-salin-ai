import FactsStrip from "@/components/FactsStrip";
import Hero from "@/components/Hero";
import ServiceMenu from "@/components/ServiceMenu";

// Home page. The other sections arrive in PLAN.md steps 15 to 19.
export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
      <FactsStrip />
      <ServiceMenu />
    </main>
  );
}
