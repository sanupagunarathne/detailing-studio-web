import type { NextRequest } from "next/server";
import { bookingStorageReady } from "@/lib/server/env";
import { allow, clientIp } from "@/lib/server/rateLimit";
import { supabasePublic } from "@/lib/server/supabase";

export type DayAvailability = { day: string; status: "open" | "full" | "blocked" | "closed" | "out_of_range"; full_slots: string[] };

const isDate = (s: string | null): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);

/** Which days and times still have room. Says nothing about who booked. */
export async function GET(req: NextRequest) {
  const from = req.nextUrl.searchParams.get("from");
  const to = req.nextUrl.searchParams.get("to") ?? from;
  if (!isDate(from) || !isDate(to)) return Response.json({ error: "invalid" }, { status: 400 });
  if (!allow(`availability:${clientIp(req.headers)}`, 120, 60 * 60 * 1000)) return Response.json({ error: "rate_limited" }, { status: 429 });
  if (!bookingStorageReady()) return Response.json({ days: [] }, { headers: { "Cache-Control": "no-store" } });

  const { data, error } = await supabasePublic().rpc("booking_availability", { p_from: from, p_to: to });
  if (error) return Response.json({ error: "unavailable" }, { status: error.code === "22023" ? 400 : 503 });
  return Response.json({ days: data as DayAvailability[] }, { headers: { "Cache-Control": "no-store" } });
}
