import AboutBand from "@/components/AboutBand";
import FactsStrip from "@/components/FactsStrip";
import GalleryGrid from "@/components/GalleryGrid";
import Hero from "@/components/Hero";
import ReviewQuote from "@/components/ReviewQuote";
import ServiceMenu from "@/components/ServiceMenu";
import VisitBand from "@/components/VisitBand";

// Home page. The contact form arrives in PLAN.md step 19.
export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
      <FactsStrip />
      <ServiceMenu />
      <AboutBand />
      <GalleryGrid />
      <ReviewQuote />
      <VisitBand />
    </main>
  );
}
