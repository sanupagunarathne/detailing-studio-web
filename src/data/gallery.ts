/**
 * Before-and-after pairs shown until the admin gallery (/admin/gallery) has published photos.
 * These are labelled placeholders, not real work.
 */
export type GalleryPair = {
  id: string;
  before: string;
  after: string;
  /** Short caption, e.g. "Bonnet, light polish". Optional. */
  caption?: string;
  /** Descriptions for screen readers, set in the admin gallery. */
  altBefore?: string;
  altAfter?: string;
  placeholder: boolean;
};

export const placeholderGallery: GalleryPair[] = [
  { id: "placeholder-1", before: "/images/placeholders/before.svg", after: "/images/placeholders/after.svg", placeholder: true },
];
