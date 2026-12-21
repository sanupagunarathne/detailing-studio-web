"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { endSession, passwordMatches, requireAdmin, startSession } from "@/lib/server/adminSession";
import { adminReady } from "@/lib/server/env";
import { GALLERY_BUCKET } from "@/lib/server/gallery";
import { allow, clientIp } from "@/lib/server/rateLimit";
import { supabaseAdmin } from "@/lib/server/supabase";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  if (!adminReady()) return { error: "The admin pages are not set up yet. See DEPLOY.md." };
  const ip = clientIp(await headers());
  if (!allow(`login:${ip}`, 5, 15 * 60 * 1000)) return { error: "Too many attempts. Wait 15 minutes and try again." };
  const password = String(form.get("password") ?? "");
  // A small pause makes guessing slower
  await new Promise((r) => setTimeout(r, 400));
  if (!passwordMatches(password)) return { error: "That password is not right." };
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

const statuses = ["pending", "confirmed", "done", "cancelled"] as const;

export async function setBookingStatus(form: FormData) {
  await requireAdmin();
  const v = z
    .object({ id: z.uuid(), status: z.enum(statuses), admin_note: z.string().max(600).optional() })
    .parse({ id: form.get("id"), status: form.get("status"), admin_note: form.get("admin_note") ?? undefined });
  const patch: Record<string, string | null> = { status: v.status };
  if (v.admin_note !== undefined) patch.admin_note = v.admin_note.trim() || null;
  const { error } = await supabaseAdmin().from("bookings").update(patch).eq("id", v.id);
  if (error) throw new Error("Could not save the booking");
  updateTag("bookings");
}

export async function saveSettings(form: FormData) {
  await requireAdmin();
  const v = z
    .object({
      daily_limit: z.coerce.number().int().min(0).max(100),
      slot_capacity: z.coerce.number().int().min(0).max(50),
      booking_days_ahead: z.coerce.number().int().min(1).max(365),
      closed_weekdays: z.array(z.coerce.number().int().min(0).max(6)),
    })
    .parse({
      daily_limit: form.get("daily_limit"),
      slot_capacity: form.get("slot_capacity"),
      booking_days_ahead: form.get("booking_days_ahead"),
      closed_weekdays: form.getAll("closed_weekdays"),
    });
  const { error } = await supabaseAdmin().from("settings").update(v).eq("id", true);
  if (error) throw new Error("Could not save the settings");
  updateTag("bookings");
}

export async function blockDate(form: FormData) {
  await requireAdmin();
  const v = z
    .object({ day: z.iso.date(), note: z.string().max(200) })
    .parse({ day: form.get("day"), note: String(form.get("note") ?? "").trim() });
  const { error } = await supabaseAdmin().from("blocked_dates").upsert({ day: v.day, note: v.note || null });
  if (error) throw new Error("Could not block the date");
  updateTag("bookings");
}

export async function unblockDate(form: FormData) {
  await requireAdmin();
  const day = z.iso.date().parse(form.get("day"));
  const { error } = await supabaseAdmin().from("blocked_dates").delete().eq("day", day);
  if (error) throw new Error("Could not unblock the date");
  updateTag("bookings");
}

const imageTypes: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
const MAX_BYTES = 5 * 1024 * 1024;

export type UploadState = { error?: string; ok?: boolean };

export async function addGalleryItem(_prev: UploadState, form: FormData): Promise<UploadState> {
  await requireAdmin();
  const before = form.get("before");
  const after = form.get("after");
  if (!(before instanceof File) || !(after instanceof File) || !before.size || !after.size)
    return { error: "Choose both a before and an after photo." };
  for (const f of [before, after]) {
    if (!imageTypes[f.type]) return { error: "Photos must be JPEG, PNG, WebP or AVIF." };
    if (f.size > MAX_BYTES) return { error: "Each photo must be 5 MB or smaller." };
  }
  const meta = z
    .object({
      caption: z.string().max(160),
      alt_before: z.string().max(200),
      alt_after: z.string().max(200),
      published: z.boolean(),
    })
    .safeParse({
      caption: String(form.get("caption") ?? "").trim(),
      alt_before: String(form.get("alt_before") ?? "").trim(),
      alt_after: String(form.get("alt_after") ?? "").trim(),
      published: form.get("published") === "on",
    });
  if (!meta.success) return { error: "Caption or descriptions are too long." };

  const db = supabaseAdmin();
  const id = crypto.randomUUID();
  const paths = { before: `${id}/before.${imageTypes[before.type]}`, after: `${id}/after.${imageTypes[after.type]}` };
  for (const [k, f] of [["before", before], ["after", after]] as const) {
    const { error } = await db.storage.from(GALLERY_BUCKET).upload(paths[k], f, { contentType: f.type, upsert: false });
    if (error) return { error: "Could not upload the photos. Check that the gallery storage bucket exists." };
  }
  const { error } = await db.from("gallery_items").insert({ id, before_path: paths.before, after_path: paths.after, ...meta.data });
  if (error) return { error: "Could not save the gallery item." };
  updateTag("gallery");
  return { ok: true };
}

export async function updateGalleryItem(form: FormData) {
  await requireAdmin();
  const v = z
    .object({ id: z.uuid(), published: z.boolean(), sort: z.coerce.number().int().min(-1000).max(1000) })
    .parse({ id: form.get("id"), published: form.get("published") === "on", sort: form.get("sort") ?? 0 });
  const { error } = await supabaseAdmin().from("gallery_items").update({ published: v.published, sort: v.sort }).eq("id", v.id);
  if (error) throw new Error("Could not save the gallery item");
  updateTag("gallery");
}

export async function deleteGalleryItem(form: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(form.get("id"));
  const db = supabaseAdmin();
  const { data } = await db.from("gallery_items").select("before_path,after_path").eq("id", id).maybeSingle();
  if (data) await db.storage.from(GALLERY_BUCKET).remove([data.before_path, data.after_path]);
  const { error } = await db.from("gallery_items").delete().eq("id", id);
  if (error) throw new Error("Could not delete the gallery item");
  updateTag("gallery");
}
