import { type NextRequest, NextResponse } from "next/server";

/**
 * Cloud UAT same-origin API proxy (Wave UAT-01).
 *
 * Browsers call `/api/v1/*` on the frontend origin. When `UAT_API_UPSTREAM` is
 * configured (server-side only, never NEXT_PUBLIC_*), this proxy forwards only
 * that path prefix to the one configured HTTPS upstream and attaches the shared
 * origin-authentication secret `UAT_API_ORIGIN_SECRET`, which the API requires
 * in Cloud UAT. Any `x-uat-origin-auth` header a client sends is discarded
 * first. It is not a generic proxy: the destination host is fixed by
 * configuration and the matcher admits only `/api/v1`.
 *
 * Cookies, CSRF headers, request bodies and responses pass through unchanged.
 * Unset `UAT_API_UPSTREAM` (local development) leaves routing untouched.
 */
const ACCESS_HEADER = "x-uat-origin-auth";

function resolveUpstream(): URL | null {
  const raw = process.env.UAT_API_UPSTREAM?.trim();
  if (!raw) return null;
  const url = new URL(raw);
  if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.username) {
    throw new Error("UAT_API_UPSTREAM must be a bare https origin");
  }
  return url;
}

export function proxy(request: NextRequest) {
  let upstream: URL | null;
  try {
    upstream = resolveUpstream();
  } catch {
    return new NextResponse("Preview API is misconfigured", { status: 503 });
  }
  if (!upstream) return NextResponse.next();

  const secret = process.env.UAT_API_ORIGIN_SECRET;
  if (!secret) return new NextResponse("Preview API is not configured", { status: 503 });

  const { pathname, search } = request.nextUrl;
  if (pathname !== "/api/v1" && !pathname.startsWith("/api/v1/")) {
    return new NextResponse("Not found", { status: 404 });
  }

  const headers = new Headers(request.headers);
  headers.delete(ACCESS_HEADER);
  headers.set(ACCESS_HEADER, secret);
  return NextResponse.rewrite(new URL(`${pathname}${search}`, upstream), { request: { headers } });
}

export const config = {
  matcher: ["/api/v1", "/api/v1/:path*"],
};
