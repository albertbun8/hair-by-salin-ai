export type GalleryImage = {
  id: string;
  src: string;
  /** Describes what is visible only: no technique is named (not known). */
  alt: string;
  /** Optional: none yet, Salin can give them (PLAN.md step 28). */
  caption?: string;
};

export const gallerySection = { title: "Gallery" } as const;

// Salin's own photos, from her Vagaro home page
// (https://mysite.vagaro.com/hairbysalin/home), copied on 2026-12-06 with the
// developer's OK; resized to 1200px and re-saved without metadata.
export const galleryImages: GalleryImage[] = [
  {
    id: "honey-blonde-waves",
    src: "/images/gallery/01.jpg",
    alt: "Long wavy honey-blonde hair, darker at the roots, seen from the back",
  },
  {
    id: "copper-ombre",
    src: "/images/gallery/02.jpg",
    alt: "Shoulder-length hair fading from deep red at the roots to bright copper ends, seen from the back",
  },
  {
    id: "ash-blonde-lob",
    src: "/images/gallery/03.jpg",
    alt: "Shoulder-length ash-blonde hair with soft waves, seen from the back",
  },
  {
    id: "platinum-waves",
    src: "/images/gallery/04.jpg",
    alt: "Long platinum-blonde waves, seen from the back and side",
  },
  {
    id: "brunette-caramel",
    src: "/images/gallery/05.jpg",
    alt: "Long brown hair melting into caramel ends, with loose waves, seen from the back",
  },
  {
    id: "bronde-waves",
    src: "/images/gallery/06.jpg",
    alt: "Long wavy hair from light brown roots to beige-blonde lengths, seen from the back",
  },
];
