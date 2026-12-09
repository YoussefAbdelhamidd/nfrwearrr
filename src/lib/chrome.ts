/**
 * Routes that render without the marketing chrome (announcement bar, footer)
 * because the Round 2 designs show only the slim header there.
 */
export const AUTH_ROUTES = [
  "/login",
  "/signup",
  "/verify",
  "/forgot-password",
  "/reset-password",
  "/reset-success",
] as const;

export function isAuthRoute(pathname: string) {
  return AUTH_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}
