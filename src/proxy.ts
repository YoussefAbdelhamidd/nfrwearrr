import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { TOKEN_COOKIE } from "@/lib/api";
import { adminDashboardUrl, adminLoginUrl } from "@/lib/admin";
import { slugExists, type SlugKind } from "@/lib/slug-exists";

const SLUG_ROUTE = /^\/(product|collections|journal)\/([^/]+)\/?$/;

/**
 * Cheap session gate (cookie presence only) for account. The account
 * layout re-checks the token with `getCurrentUser()` so an expired/invalid
 * cookie is also bounced. Admin routes redirect to the Laravel Command Center.
 * Also gives unknown product/collection/journal slugs a genuine 404 status.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(TOKEN_COOKIE)?.value);

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
      return NextResponse.redirect(adminLoginUrl());
    }
    return NextResponse.redirect(adminDashboardUrl());
  }

  const slugMatch = SLUG_ROUTE.exec(pathname);
  if (slugMatch) {
    let slug = slugMatch[2];
    try {
      slug = decodeURIComponent(slug);
    } catch {
      /* keep raw slug */
    }
    if (!(await slugExists(slugMatch[1] as SlugKind, slug))) {
      return NextResponse.rewrite(new URL("/__not-found", request.url));
    }
    return NextResponse.next();
  }

  if (pathname === "/account" || pathname.startsWith("/account/")) {
    if (!hasSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      url.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/account",
    "/account/:path*",
    "/product/:slug",
    "/collections/:slug",
    "/journal/:slug",
  ],
};
