import { servicesSection, type Price } from "@/data/services";

/** "$75", "from $120", or the consultation / complimentary label. */
export default function PriceTag({ price }: { price: Price }) {
  const labels = servicesSection.priceLabels;
  if (price === "consultation") return <>{labels.consultation}</>;
  if (price === "complimentary") return <>{labels.complimentary}</>;
  return (
    <>
      {price.startingAt && <span className="text-muted">{labels.from} </span>}
      <span className="lining-nums">${price.amount}</span>
    </>
  );
}
