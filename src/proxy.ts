import { NextRequest, NextResponse } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE, setAuthCookies, clearAuthCookies } from "@/lib/auth/cookies";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { rotateRefreshToken } from "@/lib/auth/tokens";

// Proxy runs on the Node.js runtime in Next 16, so it can verify the JWT and,
// when the 15-minute access token has expired, transparently rotate the
// 7-day refresh token. Pages and route handlers still do their own
// authoritative check via getCurrentUserId() — this layer only keeps the
// session alive and bounces signed-out users away from protected pages.
const PROTECTED_PAGE_PREFIXES = ["/dashboard", "/profile", "/cv", "/interview", "/history", "/jobs", "/companies", "/progress", "/practice"];

function isAccessTokenValid(token: string | undefined): boolean {
  if (!token) return false;
  try {
    verifyAccessToken(token);
    return true;
  } catch {
    return false;
  }
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtectedPage = PROTECTED_PAGE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (isAccessTokenValid(req.cookies.get(ACCESS_COOKIE)?.value)) {
    return NextResponse.next();
  }

  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value;
  const rotated = refreshToken ? await rotateRefreshToken(refreshToken) : null;

  if (rotated) {
    // Make the fresh access token visible to this same request's page/route
    // handler, and send both new cookies back to the browser.
    req.cookies.set(ACCESS_COOKIE, rotated.accessToken);
    req.cookies.set(REFRESH_COOKIE, rotated.refreshToken);
    const res = NextResponse.next({ request: { headers: req.headers } });
    setAuthCookies(res, rotated.accessToken, rotated.refreshToken);
    return res;
  }

  const hadStaleCookies = req.cookies.has(ACCESS_COOKIE) || req.cookies.has(REFRESH_COOKIE);

  if (isProtectedPage) {
    const res = NextResponse.redirect(new URL("/login", req.url));
    if (hadStaleCookies) clearAuthCookies(res);
    return res;
  }

  if (hadStaleCookies) {
    req.cookies.delete(ACCESS_COOKIE);
    req.cookies.delete(REFRESH_COOKIE);
    const res = NextResponse.next({ request: { headers: req.headers } });
    clearAuthCookies(res);
    return res;
  }

  return NextResponse.next();
}

export const config = {
  // Everything except static assets and the auth endpoints themselves (which
  // manage their own cookies). API routes are included so a long-idle tab's
  // first fetch gets refreshed instead of failing with 401.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/auth/).*)"],
};
