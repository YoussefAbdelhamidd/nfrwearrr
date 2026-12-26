/** Member 10% promo code shown after login / sign-up. */
export const MEMBER_PROMO_CODE = "MEGA10";

/** Non-httpOnly, short-lived cookie set by the login / sign-up server actions. */
export const PROMO_REVEAL_COOKIE = "nfr_promo_reveal";

/** localStorage key: the first-visit sign-up offer was dismissed. */
export const SIGNUP_OFFER_DISMISSED_KEY = "nfr-signup-offer-dismissed";

export function readBrowserCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp("(?:^|;\\s*)" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "=([^;]*)"),
  );
  return match ? decodeURIComponent(match[1]) : null;
}

export function clearBrowserCookie(name: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; max-age=0; samesite=lax`;
}
