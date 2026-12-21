import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { adminReady, env } from "./env";

const COOKIE = "admin_session";
const HOURS = 8;

/** Changing ADMIN_PASSWORD or SESSION_SECRET signs everyone out. */
function key() {
  return createHash("sha256").update(`${env.sessionSecret}\0${env.adminPassword}`).digest();
}
const sign = (exp: number) => createHmac("sha256", key()).update(`admin.${exp}`).digest("base64url");

function safeEqual(a: string, b: string) {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export function passwordMatches(input: string) {
  return adminReady() && safeEqual(input, env.adminPassword);
}

export async function startSession() {
  const exp = Date.now() + HOURS * 3600 * 1000;
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: HOURS * 3600,
  });
}

export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin(): Promise<boolean> {
  // Always decided at request time, never while prerendering
  await connection();
  if (!adminReady()) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [expText, mac] = value.split(".");
  const exp = Number(expText);
  if (!Number.isFinite(exp) || exp < Date.now() || !mac) return false;
  return safeEqual(mac, sign(exp));
}

/** Call at the top of every admin page and every admin action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
