"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useI18n } from "@/lib/i18n";
import {
  PROMO_REVEAL_COOKIE,
  SIGNUP_OFFER_DISMISSED_KEY,
  readBrowserCookie,
} from "./promo";

/** Pages where a sign-up offer would interrupt the shopper. */
const SKIP_PATH = /^\/(checkout|cart|signup|login|register|forgot-password|reset-password|reset-success|verify|admin|account)(\/|$)/;

/**
 * First-visit "Sign up for 10% off" offer for logged-out visitors.
 * Replaces the old newsletter popup so only one welcome popup ever shows.
 */
export function SignupOfferModal({ signedIn }: { signedIn: boolean }) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const { lang } = useI18n();
  const isAr = lang === "ar";

  useEffect(() => {
    if (signedIn) return;
    if (SKIP_PATH.test(window.location.pathname)) return;
    try {
      if (localStorage.getItem(SIGNUP_OFFER_DISMISSED_KEY)) return;
      // Returning visitors who dismissed the old newsletter popup are not nagged again.
      if (localStorage.getItem("nfr-newsletter-modal")) return;
    } catch {
      /* storage blocked: still show once per page load */
    }
    if (readBrowserCookie(PROMO_REVEAL_COOKIE)) return;
    let cancelled = false;
    let t: number | undefined;
    // The session cookie is httpOnly, so ask the server before offering sign-up.
    fetch("/api/auth/session", { cache: "no-store", credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : { signedIn: true }))
      .then((data: { signedIn?: boolean }) => {
        if (cancelled || data.signedIn) return;
        t = window.setTimeout(() => setOpen(true), 2500);
      })
      .catch(() => {
        /* unknown session state: do not risk showing it to a logged-in user */
      });
    return () => {
      cancelled = true;
      if (t !== undefined) window.clearTimeout(t);
    };
  }, [signedIn]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function dismiss() {
    try {
      localStorage.setItem(SIGNUP_OFFER_DISMISSED_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  }

  if (!open || signedIn) return null;
  if (typeof window !== "undefined" && SKIP_PATH.test(window.location.pathname)) return null;

  return (
    <div
      className="fixed inset-0 z-[calc(var(--z-toast)+10)] flex items-end justify-center px-3 pb-3 sm:items-center sm:px-4 sm:pb-0"
      dir={isAr ? "rtl" : "ltr"}
      data-testid="signup-offer-modal"
    >
      <button
        type="button"
        className="absolute inset-0 bg-ink-1000/80 backdrop-blur-[2px]"
        aria-label={isAr ? "إغلاق" : "Dismiss"}
        onClick={dismiss}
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
          onClick={dismiss}
          className="absolute end-2 top-3 flex size-10 items-center justify-center text-fg-1"
          aria-label={isAr ? "إغلاق" : "Close"}
        >
          <Icon name="close" />
        </button>

        <div className="px-6 pb-7 pt-8 text-center sm:px-9 sm:pb-9">
          <p className="nfr-label text-fg-3">
            {isAr ? "عرض الأعضاء · NFR WEAR" : "Member offer · NFR WEAR"}
          </p>

          <div className="mx-auto mt-5 flex size-24 items-center justify-center border border-fg-1 font-mono text-3xl font-bold tracking-tight text-fg-1 shadow-[var(--glow-sm)]" dir="ltr" aria-hidden="true">
            10%
          </div>

          <h2
            id={titleId}
            className="font-display mt-5 text-[clamp(26px,7vw,36px)] leading-[1] text-glow"
          >
            {isAr ? "احصل على خصم 10% على طلبك" : "Get 10% off your order"}
          </h2>
          <p className="mx-auto mt-4 max-w-[34ch] text-sm leading-relaxed text-fg-2">
            {isAr
              ? "أنشئ حساباً مع NFR Wear واحصل على كود خصم 10% للاستخدام مرة واحدة لحسابك."
              : "Sign up with NFR Wear and unlock a one-time 10% off code for your account."}
          </p>

          <div className="mt-7 flex flex-col gap-3">
            <Button href="/signup" variant="primary" className="w-full" onClick={dismiss}>
              {isAr ? "إنشاء حساب والحصول على الخصم" : "Sign Up & Claim 10%"}
            </Button>
            <p className="text-sm text-fg-3">
              {isAr ? "لديك حساب بالفعل؟ " : "Already have an account? "}
              <Link
                href="/login"
                onClick={dismiss}
                className="text-fg-1 underline underline-offset-4"
              >
                {isAr ? "تسجيل الدخول" : "Log in"}
              </Link>
            </p>
            <button
              type="button"
              onClick={dismiss}
              className="nfr-label mx-auto mt-1 min-h-10 px-3 text-fg-3 underline underline-offset-4 hover:text-fg-1"
            >
              {isAr ? "لا، شكراً" : "No thanks"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
