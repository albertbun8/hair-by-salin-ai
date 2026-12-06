export type GalleryImage = {
  id: string;
  src: string;
  alt: string;
  /** Optional: some tiles show no caption. */
  caption?: string;
};

// TODO: placeholder. Images arrive in step 16 (public/images/gallery/), real
// photos, alt text and captions in step 28.
export const galleryImages: GalleryImage[] = [
  {
    id: "balayage-soft",
    src: "/images/gallery/01.jpg",
    alt: "Soft honey balayage on long wavy hair",
    caption: "Soft balayage",
  },
  {
    id: "blonde-bright",
    src: "/images/gallery/02.jpg",
    alt: "Bright, even blonde on shoulder-length hair",
    caption: "Full highlights",
  },
  {
    id: "brunette-gloss",
    src: "/images/gallery/03.jpg",
    alt: "Glossy rich brunette colour with a smooth blowout",
  },
  {
    id: "face-framing",
    src: "/images/gallery/04.jpg",
    alt: "Face-framing highlights on medium-length hair",
    caption: "Face-framing",
  },
  {
    id: "copper",
    src: "/images/gallery/05.jpg",
    alt: "Warm copper all-over colour",
  },
  {
    id: "blowout-volume",
    src: "/images/gallery/06.jpg",
    alt: "Voluminous blowout with soft curls at the ends",
    caption: "Blowout",
  },
];
