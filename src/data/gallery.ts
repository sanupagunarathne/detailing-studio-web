/**
 * Before-and-after pairs shown until the admin gallery (stage 5) has real photos.
 * These are labelled placeholders, not real work.
 */
export type GalleryPair = {
  id: string;
  before: string;
  after: string;
  /** Short caption, e.g. "Bonnet, light polish". Optional. */
  caption?: string;
  placeholder: boolean;
};

export const placeholderGallery: GalleryPair[] = [
  { id: "placeholder-1", before: "/images/placeholders/before.svg", after: "/images/placeholders/after.svg", placeholder: true },
];
