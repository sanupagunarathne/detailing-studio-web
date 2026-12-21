import { Suspense } from "react";
import { requireAdmin } from "@/lib/server/adminSession";
import { publicImageUrl, type GalleryRow } from "@/lib/server/gallery";
import { supabaseAdmin } from "@/lib/server/supabase";
import { deleteGalleryItem, updateGalleryItem } from "../actions";
import { AdminMain, AdminNav } from "../AdminNav";
import { UploadForm } from "./UploadForm";

export default function AdminGalleryPage() {
  return (
    <>
      <AdminNav current="/admin/gallery" />
      <AdminMain title="Before and after gallery">
        <Suspense fallback={<p className="text-mist">Loading</p>}>
          <Gallery />
        </Suspense>
      </AdminMain>
    </>
  );
}

async function Gallery() {
  await requireAdmin();
  const { data, error } = await supabaseAdmin().from("gallery_items").select("*").order("sort").order("created_at", { ascending: false });
  return (
    <div className="grid gap-16">
      <section aria-labelledby="add-title">
        <h2 id="add-title" className="text-xl">Add a pair</h2>
        <div className="mt-6"><UploadForm /></div>
      </section>
      <section aria-labelledby="items-title">
        <h2 id="items-title" className="text-xl">Pairs</h2>
        <p className="mt-2 text-sm text-mist">Until at least one pair is shown, the website shows a labelled placeholder. Lower numbers come first.</p>
        {error && <p role="alert" className="mt-4 text-[#f08a94]">Could not load the gallery.</p>}
        <ul className="mt-6 grid gap-8 md:grid-cols-2">
          {!data?.length && <li className="text-sm text-mist">No pairs yet.</li>}
          {(data as GalleryRow[] | null)?.map((g) => (
            <li key={g.id} className="border border-paper/10 p-4">
              <div className="grid grid-cols-2 gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={publicImageUrl(g.before_path)} alt={g.alt_before || "Before"} className="aspect-[4/3] w-full object-cover" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={publicImageUrl(g.after_path)} alt={g.alt_after || "After"} className="aspect-[4/3] w-full object-cover" />
              </div>
              {g.caption && <p className="mt-3 text-sm">{g.caption}</p>}
              <form action={updateGalleryItem} className="mt-4 flex flex-wrap items-end gap-4">
                <input type="hidden" name="id" value={g.id} />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="published" defaultChecked={g.published} className="size-4 accent-[#1E9E5A]" /> Shown
                </label>
                <div>
                  <label htmlFor={`sort-${g.id}`} className="text-xs text-mist">Order</label>
                  <input id={`sort-${g.id}`} name="sort" type="number" defaultValue={g.sort} className="field mt-1 w-24" />
                </div>
                <button className="btn btn-secondary">Save</button>
              </form>
              <form action={deleteGalleryItem} className="mt-3">
                <input type="hidden" name="id" value={g.id} />
                <button className="text-sm text-mist underline underline-offset-4 hover:text-paper">Delete</button>
              </form>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
