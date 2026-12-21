import { bookingInput, type BookingError } from "@/lib/bookingSchema";
import { bookingStorageReady } from "@/lib/server/env";
import { allow, clientIp, ipHash } from "@/lib/server/rateLimit";
import { sameOrigin } from "@/lib/server/sameOrigin";
import { supabasePublic } from "@/lib/server/supabase";

const json = (status: number, body: { ok: true; reference: string } | { ok: false; error: BookingError }) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Forms filled in faster than this are almost always bots. */
const MIN_FILL_MS = 2500;

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json(403, { ok: false, error: "invalid" });
  if (!req.headers.get("content-type")?.startsWith("application/json")) return json(415, { ok: false, error: "invalid" });

  const ip = clientIp(req.headers);
  if (!allow(`booking:${ip}`, 6, 60 * 60 * 1000)) return json(429, { ok: false, error: "rate_limited" });

  const raw = await req.text();
  if (raw.length > 8000) return json(413, { ok: false, error: "invalid" });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: "invalid" });
  }

  const parsed = bookingInput.safeParse(body);
  if (!parsed.success) return json(400, { ok: false, error: "invalid" });
  const v = parsed.data;
  if (v.website || Date.now() - v.startedAt < MIN_FILL_MS) return json(400, { ok: false, error: "spam" });

  if (!bookingStorageReady()) return json(503, { ok: false, error: "unavailable" });

  const { data, error } = await supabasePublic().rpc("create_booking", {
    p_vehicle_type: v.vehicleType,
    p_make_model: v.makeModel,
    p_name: v.name,
    p_phone: v.phone,
    p_day: v.date,
    p_time_slot: v.time,
    p_services: v.services,
    p_notes: v.notes,
    p_locale: v.locale,
    p_ip_hash: ipHash(ip),
  });
  if (error || typeof data !== "string") {
    console.error("create_booking failed", error?.code, error?.message);
    // A date the database cannot read, or a value its checks refuse
    if (error?.code === "22007" || error?.code === "22008" || error?.code === "23514") return json(400, { ok: false, error: "invalid" });
    return json(503, { ok: false, error: "unavailable" });
  }
  if (data.startsWith("ok:")) return json(201, { ok: true, reference: data.slice(3) });
  const reason = data.slice(6) as BookingError;
  return json(reason === "rate_limited" ? 429 : 409, { ok: false, error: reason });
}
