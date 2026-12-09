import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { TOKEN_COOKIE } from "@/lib/api";
import { slugExists, type SlugKind } from "@/lib/slug-exists";

const SLUG_ROUTE = /^\/(product|collections|journal)\/([^/]+)\/?$/;

/**
 * Cheap session gate (cookie presence only) for account/admin. The account
 * layout re-checks the token with `getCurrentUser()` so an expired/invalid
 * cookie is also bounced. Also gives unknown product/collection/journal
 * slugs a genuine 404 status.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(TOKEN_COOKIE)?.value);

  const slugMatch = SLUG_ROUTE.exec(pathname);
  if (slugMatch) {
    let slug = slugMatch[2];
    try {
      slug = decodeURIComponent(slug);
    } catch {
      /* keep raw slug */
    }
    if (!(await slugExists(slugMatch[1] as SlugKind, slug))) {
      // Rewrite to a path that matches no route: renders app/not-found.tsx
      // with a genuine 404 status while keeping the URL the visitor typed.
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

  if (!pathname.startsWith("/admin") || pathname.startsWith("/admin/login")) {
    return NextResponse.next();
  }
  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/account",
    "/account/:path*",
    "/product/:slug",
    "/collections/:slug",
    "/journal/:slug",
  ],
};
