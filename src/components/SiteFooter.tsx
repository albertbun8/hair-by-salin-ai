import { site } from "@/data/site";

type FooterLink = {
  label: string;
  href: string;
  external: boolean;
};

// TODO: "Book now" points to Vagaro until our own booking goes live (PLAN.md step 39).
const links: FooterLink[] = [
  { label: site.bookLabel, href: site.bookingUrl, external: true },
  { label: "Reviews", href: "/#reviews", external: false },
  { label: "Instagram", href: site.instagram.url, external: true },
  { label: site.phone, href: site.phoneHref, external: false },
];

const linkClass =
  "inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-onband";

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-band text-onband">
      <div className="mx-auto max-w-6xl px-6 pt-10 pb-8">
        <div className="flex flex-col items-center gap-4 border-t border-onband/40 pt-6 text-center text-sm tracking-wide lg:flex-row lg:justify-between lg:text-left">
          <p>
            {site.name} · {site.location}
          </p>

          <nav aria-label="Footer">
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-1">
              {links.map((link) => (
                <li key={link.label}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      {link.label}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <a href={link.href} className={linkClass}>
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <p>
            © {year} {site.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
