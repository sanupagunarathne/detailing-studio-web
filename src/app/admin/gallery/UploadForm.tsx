"use client";

import { useActionState, useRef } from "react";
import { addGalleryItem, type UploadState } from "../actions";

export function UploadForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<UploadState, FormData>(async (prev, data) => {
    const result = await addGalleryItem(prev, data);
    if (result.ok) formRef.current?.reset();
    return result;
  }, {});
  return (
    <form ref={formRef} action={action} className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="before" className="text-sm font-medium">Before photo</label>
        <input id="before" name="before" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required className="field mt-2" />
      </div>
      <div>
        <label htmlFor="after" className="text-sm font-medium">After photo</label>
        <input id="after" name="after" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required className="field mt-2" />
      </div>
      <div>
        <label htmlFor="alt_before" className="text-sm font-medium">What the before photo shows</label>
        <input id="alt_before" name="alt_before" maxLength={200} className="field mt-2" placeholder="Bonnet with fine swirl marks" />
      </div>
      <div>
        <label htmlFor="alt_after" className="text-sm font-medium">What the after photo shows</label>
        <input id="alt_after" name="alt_after" maxLength={200} className="field mt-2" placeholder="Same bonnet after a light polish" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="caption" className="text-sm font-medium">Caption, optional</label>
        <input id="caption" name="caption" maxLength={160} className="field mt-2" placeholder="Bonnet, light polish" />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" className="size-4 accent-[#1E9E5A]" /> Show on the website now
      </label>
      <p className="text-sm text-mist sm:col-span-2">Use the same angle and light for both photos, 5 MB each at most. Only upload photos of real work you did, with the owner&apos;s permission, and no number plates.</p>
      <div className="sm:col-span-2" role="status" aria-live="polite">
        {state.error && <p className="text-sm text-[#f08a94]">{state.error}</p>}
        {state.ok && <p className="text-sm text-paper">Saved.</p>}
      </div>
      <button className="btn btn-primary justify-self-start" disabled={pending}>{pending ? "Uploading" : "Add to gallery"}</button>
    </form>
  );
}
