import { NextRequest, NextResponse } from "next/server";
import { TOKEN_COOKIE } from "@/lib/api";

/**
 * Clears a stale auth cookie, then sends the browser to login (or `next`).
 * Used when the cookie exists but the API no longer accepts the token.
 */
export async function GET(request: NextRequest) {
  const next = request.nextUrl.searchParams.get("next") || "/login";
  const safeNext =
    next.startsWith("/") && !next.startsWith("//") && !next.includes("://")
      ? next
      : "/login";

  const target = safeNext.startsWith("/login")
    ? safeNext
    : `/login?next=${encodeURIComponent(safeNext)}`;

  const response = NextResponse.redirect(new URL(target, request.url));
  response.cookies.set(TOKEN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
