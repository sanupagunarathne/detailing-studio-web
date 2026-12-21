import "server-only";
import { createHmac } from "node:crypto";
import { env } from "./env";

/**
 * A quick first check kept in memory. It only sees requests to this server instance,
 * so the database keeps its own limit as well (see create_booking in supabase/migrations).
 */
const hits = new Map<string, number[]>();

export function allow(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return true;
}

export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip") || "unknown";
}

/** The IP address is never stored: only this salted hash, for rate limiting. */
export function ipHash(ip: string): string {
  return createHmac("sha256", env.sessionSecret || env.supabaseAnonKey || "local").update(ip).digest("hex").slice(0, 32);
}
