import "server-only";

/** Server-only settings from .env.local (or the host's environment variables). */
export const env = {
  supabaseUrl: process.env.SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  adminPassword: process.env.ADMIN_PASSWORD ?? "",
  sessionSecret: process.env.SESSION_SECRET ?? "",
};

export const bookingStorageReady = () => Boolean(env.supabaseUrl && env.supabaseAnonKey);
export const adminReady = () =>
  Boolean(env.supabaseUrl && env.supabaseServiceKey && env.adminPassword.length >= 12 && env.sessionSecret.length >= 32);
