import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { placeholderGallery, type GalleryPair } from "@/data/gallery";
import { bookingStorageReady, env } from "./env";
import { supabasePublic } from "./supabase";

export const GALLERY_BUCKET = "gallery";
export const publicImageUrl = (path: string) =>
  `${env.supabaseUrl}/storage/v1/object/public/${GALLERY_BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`;

export type GalleryRow = {
  id: string;
  before_path: string;
  after_path: string;
  caption: string | null;
  alt_before: string;
  alt_after: string;
  published: boolean;
  sort: number;
  created_at: string;
};

/** Published before-and-after pairs, or the labelled placeholder when there are none yet. */
export async function getGallery(): Promise<GalleryPair[]> {
  "use cache";
  cacheTag("gallery");
  cacheLife("hours");
  if (!bookingStorageReady()) return placeholderGallery;
  const { data, error } = await supabasePublic()
    .from("gallery_items")
    .select("id,before_path,after_path,caption,alt_before,alt_after")
    .eq("published", true)
    .order("sort", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(12);
  if (error || !data?.length) return placeholderGallery;
  return (data as GalleryRow[]).map((r) => ({
    id: r.id,
    before: publicImageUrl(r.before_path),
    after: publicImageUrl(r.after_path),
    caption: r.caption ?? undefined,
    altBefore: r.alt_before || undefined,
    altAfter: r.alt_after || undefined,
    placeholder: false,
  }));
}
