import Image from "next/image";
import { Fragment } from "react";
import ArchFrame from "@/components/ArchFrame";
import KeepOpenedInView from "@/components/KeepOpenedInView";
import {
  serviceCategories,
  servicesSection,
  type Price,
} from "@/data/services";
import { site } from "@/data/site";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

// Cormorant's "+" is small and sits low; Jost's matches the serif capitals.
function ServiceName({ name }: { name: string }) {
  return name.split("+").map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <span className="font-sans font-light">+</span>}
      {part}
    </Fragment>
  ));
}

function PriceTag({ price }: { price: Price }) {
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

export default function ServiceMenu() {
  return (
    <section id="services" className="scroll-mt-4 px-6 py-16 md:py-24">
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-medium tracking-[0.28em] text-gold uppercase">
          {servicesSection.eyebrow}
        </p>
        <h2 className="mt-3 text-center font-serif text-[clamp(2.125rem,5vw,3rem)] font-light tracking-[0.08em] uppercase">
          {servicesSection.title}
        </h2>

        <div className="mt-10 grid gap-12 md:mt-14 lg:grid-cols-[20rem_1fr] lg:items-start lg:gap-16">
          <ArchFrame className="mx-auto w-full max-w-60 md:max-w-xs lg:sticky lg:top-26">
            <Image
              src={servicesSection.photo.src}
              alt={servicesSection.photo.alt}
              fill
              sizes="(min-width: 768px) 292px, 212px"
              className="object-cover"
            />
          </ArchFrame>

          <div className="min-w-0">
            <KeepOpenedInView>
              {serviceCategories.map((category) => (
                // All closed on load; a shared `name` makes them an exclusive
                // accordion, natively (opening one closes the others, no
                // JavaScript), developer 2026-12-07.
                <details
                  key={category.id}
                  name="service-categories"
                  className="group scroll-mt-4 border-b border-line"
                >
                  <summary
                    className={`flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-xs tracking-[0.22em] uppercase [&::-webkit-details-marker]:hidden ${focusRing}`}
                  >
                    <h3>
                      {category.name}{" "}
                      <span className="text-muted lining-nums">
                        ({category.services.length})
                      </span>
                    </h3>
                    <svg
                      aria-hidden="true"
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      className="shrink-0 text-gold transition-transform group-open:rotate-45 motion-reduce:transition-none"
                    >
                      <path d="M7 0v14M0 7h14" />
                    </svg>
                  </summary>

                  <ul className="pb-4">
                    {category.services.map((service) => (
                      <li
                        key={service.id}
                        className="flex items-baseline justify-between gap-4 border-t border-line py-4"
                      >
                        <div className="min-w-0">
                          <p className="font-serif text-[1.375rem] leading-tight font-medium lining-nums">
                            <ServiceName name={service.name} />
                          </p>
                          {service.description && (
                            <p className="mt-1 text-sm text-muted">
                              {service.description}
                            </p>
                          )}
                        </div>
                        <p className="shrink-0 text-sm whitespace-nowrap">
                          <PriceTag price={service.price} />
                        </p>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </KeepOpenedInView>

            <div className="mt-10 text-center">
              {/* TODO: points to Vagaro until our own booking goes live (PLAN.md step 39). */}
              <a
                href={site.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-11 items-center border border-ink px-7 text-[0.6875rem] tracking-[0.22em] uppercase hover:bg-ink hover:text-bg ${focusRing}`}
              >
                {servicesSection.cta}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
