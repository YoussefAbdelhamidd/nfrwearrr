"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { setConsent } from "@/lib/analytics";

const KEY = "nfr-cookie-consent";

export type CookieChoice = "accepted" | "rejected" | "custom";

export function readCookieChoice(): CookieChoice | null {
  if (typeof window === "undefined") return null;
  try {
    const v = localStorage.getItem(KEY);
    if (v === "accepted" || v === "rejected" || v === "custom") return v;
  } catch {
    /* ignore */
  }
  return null;
}

/**
 * Persists the visitor's cookie choice and mirrors it to the first-party
 * analytics consent, so there is a single consent prompt for the whole site.
 */
export function writeCookieChoice(choice: CookieChoice, prefs?: { analytics: boolean }) {
  try {
    localStorage.setItem(KEY, choice);
    const analyticsAllowed =
      choice === "accepted" || (choice === "custom" && Boolean(prefs?.analytics));
    setConsent(analyticsAllowed ? "granted" : "denied");
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event("nfr-cookie-change"));
}

export function CookieBanner({
  onPreferences,
}: {
  onPreferences: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!readCookieChoice()) setVisible(true);
    const onChange = () => {
      if (readCookieChoice()) setVisible(false);
    };
    window.addEventListener("nfr-cookie-change", onChange);
    return () => window.removeEventListener("nfr-cookie-change", onChange);
  }, []);

  // Reserve room for the fixed banner so it never sits on top of page content
  // (footer links, last product row, form buttons): body gets bottom padding
  // equal to the banner height while it is visible (see globals.css).
  useEffect(() => {
    const root = document.documentElement;
    const el = ref.current;
    if (!visible || !el) {
      root.style.removeProperty("--cookie-banner-h");
      return;
    }
    const sync = () => root.style.setProperty("--cookie-banner-h", `${el.offsetHeight}px`);
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--cookie-banner-h");
    };
  }, [visible]);

  if (!visible) return null;

  function choose(choice: CookieChoice) {
    writeCookieChoice(choice);
    setVisible(false);
  }

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-3 bottom-3 z-[var(--z-toast)] border border-line-strong bg-ink-1000/95 backdrop-blur-sm md:inset-x-0 md:bottom-0 md:border-x-0 md:border-b-0 md:border-line"
    >
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between md:gap-8 md:px-[var(--gutter)] md:py-4">
        <div className="max-w-3xl">
          <p className="nfr-label text-fg-1">Cookies</p>
          <p className="mt-2 text-base leading-snug text-fg-2 md:mt-1.5 md:text-[13px]">
            We use cookies to run the store, remember your bag and measure what works.
            <span className="hidden md:inline"> Change your choice anytime in Cookie settings.</span>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 md:flex md:items-center md:gap-4">
          <Button
            variant="secondary"
            className="order-first col-span-2 min-h-12 md:order-last md:col-auto md:min-h-11 md:px-6"
            onClick={() => choose("accepted")}
          >
            Accept all
          </Button>
          <Button
            variant="secondary"
            className="min-h-12 md:min-h-11 md:px-6"
            onClick={() => choose("rejected")}
          >
            Reject
          </Button>
          <button
            type="button"
            className="nfr-label min-h-12 border border-white/80 text-fg-1 hover:bg-white hover:text-black hover:shadow-[var(--glow-outline)] focus-visible:shadow-[var(--glow-outline)] focus-visible:outline-none md:order-first md:min-h-11 md:px-6"
            onClick={onPreferences}
          >
            Preferences
          </button>
        </div>
      </div>
    </div>
  );
}
