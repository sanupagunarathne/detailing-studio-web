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
  // Skip Next internals, API routes, admin, and any file with an extension.
  matcher: ["/((?!_next|api|admin|models|images|.*\\..*).*)"],
};
