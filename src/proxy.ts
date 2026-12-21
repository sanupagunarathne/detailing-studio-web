import { NextResponse, type NextRequest } from "next/server";

// Keep in step with src/config/locales.ts (proxy should not import app modules).
const PREFIXED = ["si", "ta"];
const DEFAULT = "en";

/**
 * English lives at "/" (internally "/en").
 * Sinhala and Tamil live at "/si" and "/ta".
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";

  // Admin: send anyone without a current session to the sign-in page before anything renders.
  // This only looks at the expiry; every admin page and action also checks the signature.
  if (first === "admin") {
    if (pathname === "/admin/login") return NextResponse.next();
    const exp = Number(request.cookies.get("admin_session")?.value.split(".")[0]);
    if (Number.isFinite(exp) && exp > Date.now()) return NextResponse.next();
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  if (first === DEFAULT) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(DEFAULT.length + 1) || "/";
    return NextResponse.redirect(url, 308);
  }
  if (PREFIXED.includes(first)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Skip Next internals, API routes and any file with an extension. Admin pages are matched separately.
  matcher: ["/((?!_next|api|admin|models|images|.*\\..*).*)", "/admin/:path*"],
};
