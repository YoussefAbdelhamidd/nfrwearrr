"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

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

export function writeCookieChoice(choice: CookieChoice) {
  try {
    localStorage.setItem(KEY, choice);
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

  useEffect(() => {
    if (!readCookieChoice()) setVisible(true);
    const onChange = () => {
      if (readCookieChoice()) setVisible(false);
    };
    window.addEventListener("nfr-cookie-change", onChange);
    return () => window.removeEventListener("nfr-cookie-change", onChange);
  }, []);

  if (!visible) return null;

  function choose(choice: CookieChoice) {
    writeCookieChoice(choice);
    setVisible(false);
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-[var(--z-toast)] border-t border-line bg-ink-1000/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-4 px-[var(--gutter)] py-4 md:flex-row md:items-center md:justify-between md:gap-8">
        <p className="max-w-2xl text-sm text-fg-2">
          <span className="nfr-label text-fg-1">Cookies</span>
          <span className="mx-2 text-fg-disabled">·</span>
          We use cookies to run the store, remember your bag and measure what works.
          Change your choice anytime in Cookie settings.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="nfr-label text-fg-1 underline underline-offset-4"
            onClick={onPreferences}
          >
            Preferences
          </button>
          <Button variant="secondary" className="min-h-11 px-4" onClick={() => choose("rejected")}>
            Reject
          </Button>
          <Button className="min-h-11 px-4" onClick={() => choose("accepted")}>
            Accept all
          </Button>
        </div>
      </div>
    </div>
  );
}
