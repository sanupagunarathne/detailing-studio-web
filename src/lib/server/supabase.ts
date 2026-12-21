import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";

const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

let publicClient: SupabaseClient | null = null;
let adminClient: SupabaseClient | null = null;

/** Visitor rights only: can create bookings and read the published gallery. */
export function supabasePublic(): SupabaseClient {
  return (publicClient ??= createClient(env.supabaseUrl, env.supabaseAnonKey, options));
}

/** Full access. Only for admin pages, after the admin session is checked. */
export function supabaseAdmin(): SupabaseClient {
  return (adminClient ??= createClient(env.supabaseUrl, env.supabaseServiceKey, options));
}
