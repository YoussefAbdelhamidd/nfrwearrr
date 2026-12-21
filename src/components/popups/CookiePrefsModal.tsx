"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { writeCookieChoice } from "./CookieBanner";

type Prefs = { analytics: boolean; marketing: boolean };

export function CookiePrefsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [prefs, setPrefs] = useState<Prefs>({ analytics: false, marketing: false });

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  function save() {
    writeCookieChoice("custom", { analytics: prefs.analytics });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center px-4">
      <button type="button" className="absolute inset-0 bg-ink-1000/80" aria-label="Dismiss" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-md border border-fg-1 bg-ink-1000 p-6 shadow-[var(--glow-sm)] md:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="font-display text-[32px] leading-none text-glow">
            Cookie settings
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="flex size-10 items-center justify-center text-fg-1"
            aria-label="Close"
          >
            <Icon name="close" />
          </button>
        </div>
        <p className="mt-4 text-sm text-fg-2">
          Essential cookies stay on. Everything else is optional.
        </p>
        <ul className="mt-6 space-y-4">
          <li className="flex items-center justify-between gap-4 border border-line p-4">
            <div>
              <p className="nfr-label text-fg-1">Essential</p>
              <p className="mt-1 text-[12px] text-fg-3">Bag, session, security</p>
            </div>
            <span className="nfr-label text-fg-3">Always on</span>
          </li>
          {(
            [
              ["analytics", "Analytics", "Measure what works"],
              ["marketing", "Marketing", "Drops & Inner Circle"],
            ] as const
          ).map(([key, label, hint]) => (
            <li key={key} className="flex items-center justify-between gap-4 border border-line p-4">
              <div>
                <p className="nfr-label text-fg-1">{label}</p>
                <p className="mt-1 text-[12px] text-fg-3">{hint}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs[key]}
                onClick={() => setPrefs((p) => ({ ...p, [key]: !p[key] }))}
                className={cn(
                  "relative h-7 w-12 rounded-full border",
                  prefs[key] ? "border-fg-1 bg-fg-1" : "border-line-strong bg-ink-900",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 size-5 rounded-full transition-all",
                    prefs[key] ? "start-[22px] bg-ink-1000" : "start-0.5 bg-fg-3",
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button className="flex-1" onClick={save}>
            Save preferences
          </Button>
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => {
              writeCookieChoice("accepted");
              onClose();
            }}
          >
            Accept all
          </Button>
        </div>
      </div>
    </div>
  );
}
