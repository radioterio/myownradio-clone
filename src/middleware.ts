import { NextRequest, NextResponse } from "next/server";

// Legacy (ngRoute) registers SOME routes with a trailing slash and auto-redirects
// the other form. This table lists the slash-canonical paths; everything else is
// canonical without the slash.
const SLASH_CANONICAL = new Set([
  "/streams",
  "/new",
  "/recent",
  "/categories",
  "/bookmarks",
  "/my",
  "/login",
  "/profile",
  "/profile/tracks",
  "/profile/streams",
]);

// Legacy `redirectTo` routes (main.ang.js).
const REDIRECTS = new Map([
  ["/category", "/categories/"],
  ["/user", "/"],
]);

const SESSION_COOKIE = "secure_session";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const stripped = pathname !== "/" && pathname.endsWith("/")
    ? pathname.slice(0, -1)
    : pathname;

  // Legacy redirectTo routes.
  const redirectTarget = REDIRECTS.get(stripped);
  if (redirectTarget) {
    return NextResponse.redirect(new URL(redirectTarget, request.url), 308);
  }

  // Trailing-slash canonicalization.
  if (SLASH_CANONICAL.has(stripped)) {
    if (!pathname.endsWith("/")) {
      return NextResponse.redirect(new URL(`${pathname}/`, request.url), 308);
    }
  } else if (pathname !== "/" && pathname.endsWith("/")) {
    return NextResponse.redirect(new URL(stripped, request.url), 308);
  }

  // Fast server-side bounce for the authed area (legacy DoDashboard does the same).
  if (stripped === "/profile" || stripped.startsWith("/profile/")) {
    if (!request.cookies.get(SESSION_COOKIE)?.value) {
      return NextResponse.redirect(new URL("/login/", request.url), 307);
    }
  }

  // Expose the pathname to the server layout (route-scoped body class).
  const headers = new Headers(request.headers);
  headers.set("x-pathname", pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // Pages only — proxies, static assets, and Next internals are excluded.
  matcher: [
    "/((?!api|radio-manager|flow|content|_next|favicon\\.ico|css|fonts|icomoon|images|js|robots\\.txt).*)",
  ],
};
