"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useI18n } from "@/lib/i18n";
import { PromoCodeCard } from "./PromoCodeCard";
import {
  PROMO_REVEAL_COOKIE,
  SIGNUP_OFFER_DISMISSED_KEY,
  clearBrowserCookie,
  readBrowserCookie,
} from "./promo";

/**
 * Shows the WELCOME10 (one-time 10% off) code right after a successful login or sign-up.
 * The auth server actions set the short-lived `nfr_promo_reveal` cookie.
 */
export function PromoRevealModal() {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [kind, setKind] = useState<"login" | "signup" | null>(null);
  const { lang } = useI18n();
  const isAr = lang === "ar";

  useEffect(() => {
    const check = () => {
      const v = readBrowserCookie(PROMO_REVEAL_COOKIE);
      if (v === "login" || v === "signup") {
        setKind(v);
        try {
          localStorage.setItem(SIGNUP_OFFER_DISMISSED_KEY, "1");
        } catch {
          /* ignore */
        }
      }
    };
    check();
    // Login / sign-up redirect with a client-side navigation, so the layout
    // (and this component) is not remounted. Poll briefly for the cookie.
    const poll = window.setInterval(check, 400);
    window.addEventListener("focus", check);
    window.addEventListener("popstate", check);
    return () => {
      window.clearInterval(poll);
      window.removeEventListener("focus", check);
      window.removeEventListener("popstate", check);
    };
  }, []);

  useEffect(() => {
    if (!kind) return;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [kind]);

  function close() {
    clearBrowserCookie(PROMO_REVEAL_COOKIE);
    setKind(null);
  }

  if (!kind) return null;
  const signup = kind === "signup";

  return (
    <div
      className="fixed inset-0 z-[calc(var(--z-toast)+20)] flex items-end justify-center px-3 pb-3 sm:items-center sm:px-4 sm:pb-0"
      dir={isAr ? "rtl" : "ltr"}
      data-testid="promo-reveal-modal"
    >
      <button
        type="button"
        className="absolute inset-0 bg-ink-1000/85 backdrop-blur-[2px]"
        aria-label={isAr ? "إغلاق" : "Dismiss"}
        onClick={close}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-md overflow-hidden border border-fg-1 bg-ink-1000 shadow-[var(--glow-sm)]"
      >
        <div className="h-1 w-full bg-fg-1" aria-hidden="true" />
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          className="absolute end-2 top-3 flex size-10 items-center justify-center text-fg-1"
          aria-label={isAr ? "إغلاق" : "Close"}
        >
          <Icon name="close" />
        </button>

        <div className="px-6 pb-7 pt-8 text-center sm:px-9 sm:pb-9">
          <p className="nfr-label text-fg-3">
            {signup
              ? isAr
                ? "أهلاً بك في NFR WEAR"
                : "Welcome to NFR WEAR"
              : isAr
                ? "أهلاً بعودتك"
                : "Welcome back"}
          </p>
          <h2
            id={titleId}
            className="font-display mt-4 text-[clamp(26px,7vw,36px)] leading-[1] text-glow"
          >
            {isAr ? "كود خصم 10% الخاص بك" : "Your 10% off promo code"}
          </h2>
          <p className="mx-auto mt-4 max-w-[34ch] text-sm leading-relaxed text-fg-2">
            {isAr
              ? "كود خصم 10% للاستخدام مرة واحدة لحسابك. استخدمه عند إتمام الطلب وأنت مسجّل الدخول."
              : "One-time 10% off code for your account. Use it at checkout while signed in."}
          </p>

          <div className="mt-6">
            <PromoCodeCard />
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <Button href="/shop" variant="primary" className="w-full" onClick={close}>
              {isAr ? "تسوق الآن" : "Shop Now"}
            </Button>
            <button
              type="button"
              onClick={close}
              className="nfr-label mx-auto min-h-10 px-3 text-fg-3 underline underline-offset-4 hover:text-fg-1"
            >
              {isAr ? "إغلاق" : "Close"}
            </button>
          </div>
          <p className="mt-3 text-[11px] text-fg-3">
            {isAr
              ? "ستجد الكود دائماً في صفحة حسابك."
              : "You can always find this code in your account."}
          </p>
        </div>
      </div>
    </div>
  );
}
