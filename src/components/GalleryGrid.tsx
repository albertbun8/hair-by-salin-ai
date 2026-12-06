import Image from "next/image";
import { galleryImages, gallerySection } from "@/data/gallery";

export default function GalleryGrid() {
  return (
    <section id="gallery" className="scroll-mt-4 px-6 py-16 md:py-24">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center font-serif text-[clamp(2.125rem,5vw,3rem)] font-light tracking-[0.08em] uppercase">
          {gallerySection.title}
        </h2>

        {/* Two columns on phone; from md three, the middle column taller. */}
        <ul className="mt-10 grid grid-cols-2 gap-3 md:mt-14 md:grid-cols-3 md:items-center md:gap-5">
          {galleryImages.map((image, i) => (
            <li
              key={image.id}
              className={`relative overflow-hidden bg-wheat ${
                i % 3 === 1 ? "aspect-[3/4]" : "aspect-[3/4] md:aspect-square"
              }`}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 1072px) 328px, (min-width: 768px) 31vw, 50vw"
                className="object-cover"
              />
              {image.caption && (
                <p className="absolute inset-x-0 bottom-0 bg-bg/85 px-3 py-2 text-center text-[0.6875rem] tracking-[0.2em] uppercase">
                  {image.caption}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
