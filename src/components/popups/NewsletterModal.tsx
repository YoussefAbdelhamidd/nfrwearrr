"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { assets } from "@/data/assets";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Badge } from "@/components/ui/Badge";
import { readCookieChoice } from "./CookieBanner";

const KEY = "nfr-newsletter-modal";

export function NewsletterModal() {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY)) return;
    } catch {
      return;
    }
    // Never interrupt checkout / order placement with the newsletter popup.
    if (/^\/(checkout|cart)(\/|$)/.test(window.location.pathname)) return;
    // Wait until the cookie banner has been answered, then start the delay.
    let t: number | undefined;
    const arm = () => {
      if (t !== undefined || !readCookieChoice()) return;
      t = window.setTimeout(() => setOpen(true), 4200);
    };
    arm();
    window.addEventListener("nfr-cookie-change", arm);
    return () => {
      window.removeEventListener("nfr-cookie-change", arm);
      if (t !== undefined) window.clearTimeout(t);
    };
  }, []);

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
      localStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address");
      return;
    }
    setError(null);
    setDone(true);
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
  }

  if (!open) return null;

  const image = assets.photos.model1;

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center px-4">
      <button type="button" className="absolute inset-0 bg-ink-1000/80" aria-label="Dismiss" onClick={dismiss} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative grid w-full max-w-3xl overflow-hidden border border-fg-1 bg-ink-1000 shadow-[var(--glow-sm)] md:grid-cols-2"
      >
        <div className="relative hidden min-h-[420px] md:block">
          <Image src={image.src} alt="" fill className="object-cover grayscale" sizes="400px" />
        </div>
        <div className="relative p-6 md:p-8">
          <button
            ref={closeRef}
            type="button"
            onClick={dismiss}
            className="absolute end-3 top-3 flex size-10 items-center justify-center text-fg-1"
            aria-label="Close"
          >
            <Icon name="close" />
          </button>

          {done ? (
            <div className="flex min-h-[320px] flex-col justify-center">
              <p className="nfr-label text-fg-3">Inner circle</p>
              <h2 id={titleId} className="font-display nfr-display-s mt-3 text-glow">
                You&apos;re in.
              </h2>
              <p className="mt-4 text-sm text-fg-2">
                Check your inbox — your 10% code is waiting.
              </p>
              <p className="mt-8 inline-flex items-center gap-2 nfr-label text-fg-1">
                <Icon name="check" size={14} />
                Subscribed
              </p>
            </div>
          ) : (
            <>
              <p className="nfr-label text-fg-3">Inner circle</p>
              <h2 id={titleId} className="font-display nfr-display-s mt-3 max-w-[12ch] text-glow">
                10% off your first drop
              </h2>
              <p className="mt-4 text-sm text-fg-2">
                Early access to drops, restocks and the journal. No noise.
              </p>
              <form onSubmit={submit} className="mt-8 space-y-3" noValidate>
                <Input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  invalid={Boolean(error)}
                  aria-label="Email address"
                />
                {error ? (
                  <p className="inline-flex items-center gap-2 text-sm text-fg-1" role="alert">
                    <Badge tone="solid">Error</Badge>
                    {error}
                  </p>
                ) : null}
                <Button type="submit" className="w-full">
                  Unlock 10%
                </Button>
              </form>
              <button
                type="button"
                onClick={dismiss}
                className="mt-4 nfr-label text-fg-3 underline underline-offset-4 hover:text-fg-1"
              >
                No thanks
              </button>
              <p className="mt-6 text-[11px] leading-relaxed text-fg-3">
                By joining you agree to our{" "}
                <Link href="/privacy" className="underline underline-offset-2">
                  privacy policy
                </Link>
                .
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
