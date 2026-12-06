import Image from "next/image";
import ArchFrame from "@/components/ArchFrame";
import { about } from "@/data/about";

export default function AboutBand() {
  return (
    <section
      id="about"
      className="scroll-mt-4 bg-band px-6 py-16 text-onband md:py-24"
    >
      <div className="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-[20rem_1fr] lg:gap-16">
        <ArchFrame tone="band" className="mx-auto w-full max-w-60 md:max-w-xs">
          <Image
            src={about.portrait.src}
            alt={about.portrait.alt}
            fill
            sizes="(min-width: 768px) 292px, 212px"
            className="object-cover"
          />
        </ArchFrame>

        <div className="min-w-0 text-center lg:text-left">
          <p className="text-xs font-medium tracking-[0.28em] uppercase">
            {about.eyebrow}
          </p>
          <h2 className="mt-3 font-serif text-[clamp(2.125rem,5vw,3rem)] font-light tracking-[0.08em] uppercase">
            {about.title}
          </h2>

          <div className="mx-auto mt-6 max-w-prose space-y-4 text-left leading-relaxed lining-nums lg:mx-0">
            {about.bio.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>

          <a
            href={about.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex min-h-11 items-center text-xs tracking-[0.22em] uppercase underline decoration-onband/60 underline-offset-8 hover:decoration-onband focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-onband"
          >
            {about.link.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
