import ContactForm from "@/components/ContactForm";
import { contact } from "@/data/contact";
import { formatTime, openingHours } from "@/data/hours";
import { site } from "@/data/site";
import { visit } from "@/data/visit";

const eyebrow = "text-xs font-medium tracking-[0.28em] uppercase";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-onband";

const textLink = `inline-flex min-h-11 items-center underline decoration-onband/60 underline-offset-8 hover:decoration-onband ${focusRing}`;

// Footer sits right under this band, on the same colour (SiteFooter, in
// layout.tsx so other pages get it too), so the two read as one block.
export default function VisitBand() {
  return (
    <section
      id="visit"
      aria-labelledby="visit-title"
      className="scroll-mt-4 bg-band pt-16 pb-6 text-onband md:pt-24 md:pb-10"
    >
      {/* Padding inside max-w-6xl, as in the header and footer, so the edges
          line up. Three columns from lg spread over the full width (developer,
          2026-12-07); the contact form (step 19) goes on its own row below. */}
      <div className="mx-auto max-w-6xl px-6">
        <h2
          id="visit-title"
          className="font-serif text-[clamp(2.125rem,5vw,3rem)] font-light tracking-[0.08em] uppercase"
        >
          {visit.title}
        </h2>
        <p className="mt-4 max-w-md leading-relaxed">{visit.intro}</p>

        <div className="mt-10 grid gap-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-16">
          <div>
            <h3 className={eyebrow}>{visit.addressTitle}</h3>
            <address className="mt-4 leading-relaxed not-italic">
              {site.address.street}
              <br />
              {site.address.venue}
              <br />
              {visit.cityLine}
            </address>
            <a
              href={visit.directions.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-2 text-xs tracking-[0.22em] uppercase ${textLink}`}
            >
              {visit.directions.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>

          {/* md: right column over two rows (Find us and Contact stack on
              the left); lg: the middle of three columns. */}
          <div className="md:col-start-2 md:row-span-2 md:row-start-1 lg:row-span-1">
            <h3 id="hours-title" className={eyebrow}>
              {visit.hoursTitle}
            </h3>
            <table
              aria-labelledby="hours-title"
              className="mt-4 w-full max-w-sm text-sm lining-nums"
            >
              <tbody>
                {openingHours.map(({ dayOfWeek, hours }) => (
                  <tr key={dayOfWeek} className="border-b border-onband/30">
                    <th scope="row" className="py-2 text-left font-normal">
                      {dayOfWeek}
                    </th>
                    <td className="py-2 text-right">
                      {hours ? (
                        <>
                          <time dateTime={hours.from}>
                            {formatTime(hours.from)}
                          </time>{" "}
                          –{" "}
                          <time dateTime={hours.to}>
                            {formatTime(hours.to)}
                          </time>
                        </>
                      ) : (
                        visit.closed
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3 className={eyebrow}>{visit.contactTitle}</h3>
            <ul className="mt-3 flex flex-col items-start">
              <li>
                <a href={site.phoneHref} className={textLink}>
                  {site.phone}
                </a>
              </li>
              <li>
                <a
                  href={site.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={textLink}
                >
                  {site.instagram.handle}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            </ul>

            {/* TODO: points to Vagaro until our own booking goes live (PLAN.md step 39). */}
            <a
              href={site.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-8 inline-flex min-h-12 items-center bg-onband px-7 text-xs font-medium tracking-[0.22em] text-band uppercase hover:opacity-90 ${focusRing}`}
            >
              {visit.book}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>

        {/* Contact form on its own row under the three columns (developer,
            2026-12-07): heading on the left, form over two columns. */}
        <div className="mt-16 grid gap-10 border-t border-onband/30 pt-12 md:mt-20 lg:grid-cols-3 lg:gap-16">
          <div>
            <h3
              id="contact-title"
              className="font-serif text-3xl font-light tracking-[0.06em] uppercase"
            >
              {contact.title}
            </h3>
            <p className="mt-4 max-w-sm leading-relaxed">{contact.intro}</p>
          </div>
          <div className="lg:col-span-2">
            <ContactForm labelledBy="contact-title" />
          </div>
        </div>
      </div>
    </section>
  );
}
