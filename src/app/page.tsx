import AboutBand from "@/components/AboutBand";
import FactsStrip from "@/components/FactsStrip";
import GalleryGrid from "@/components/GalleryGrid";
import Hero from "@/components/Hero";
import ReviewQuote from "@/components/ReviewQuote";
import ServiceMenu from "@/components/ServiceMenu";

// Home page. The other sections arrive in PLAN.md steps 18 and 19.
export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
      <FactsStrip />
      <ServiceMenu />
      <AboutBand />
      <GalleryGrid />
      <ReviewQuote />
    </main>
  );
}
