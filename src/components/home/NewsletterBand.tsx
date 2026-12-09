"use client";

import Image from "next/image";
import { useId, useState, type FormEvent } from "react";
import { assets } from "@/data/assets";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Inline "Join the inner circle" band (design section 13, inline signup states):
 * default → error (inverted ERROR tag under the field) → success ("You're in.").
 * UI-only: no newsletter endpoint exists yet, so success is local.
 */
export function NewsletterBand({ className }: { className?: string }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const errorId = useId();
  const titleId = useId();

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) {
      setError("Enter a valid email address");
      return;
    }
    setError(null);
    setDone(true);
  }

  return (
    <section
      aria-labelledby={titleId}
      className={cn("relative overflow-hidden border border-line bg-ink-1000/60", className)}
    >
      <Image
        src={assets.brand.eye.src}
        alt=""
        width={650}
        height={500}
        aria-hidden
        className="pointer-events-none absolute -right-10 top-1/2 w-[340px] -translate-y-1/2 opacity-[0.12] [filter:invert(1)] md:right-0 md:w-[420px]"
      />
      <div className="relative z-10 flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:gap-10 md:px-10 md:py-10">
        <div className="max-w-xl">
          <h2 id={titleId} className="font-display text-[clamp(36px,4.2vw,56px)] leading-[0.92] text-glow">
            {done ? "You’re in." : "Join the inner circle"}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-fg-2">
            {done
              ? "Check your inbox — your 10% code is waiting."
              : "Early access to drops, restocks and 10% off your first order."}
          </p>
        </div>

        {done ? (
          <p className="inline-flex items-center gap-3 nfr-label text-fg-1" role="status">
            <Icon name="check" size={16} />
            Subscribed
          </p>
        ) : (
          <form onSubmit={onSubmit} noValidate className="w-full md:w-[380px] md:shrink-0 lg:w-[440px]">
            <div className="flex flex-col gap-3 md:flex-row md:gap-2">
              <label className="sr-only" htmlFor={`${errorId}-email`}>
                Email address
              </label>
              <input
                id={`${errorId}-email`}
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={Boolean(error) || undefined}
                aria-describedby={error ? errorId : undefined}
                className={cn(
                  "min-h-12 w-full min-w-0 border bg-ink-1000 px-4 text-[14px] text-fg-1 outline-none placeholder:text-fg-3 focus-visible:border-fg-1",
                  error ? "border-fg-1 shadow-[var(--glow-outline)]" : "border-line-strong",
                )}
              />
              <Button type="submit" className="min-h-12 shrink-0 shadow-[var(--glow-btn)] md:px-7">
                Join
              </Button>
            </div>
            {error ? (
              <p id={errorId} role="alert" className="mt-2 flex items-center gap-2 text-[12px] font-semibold text-fg-1">
                <span className="bg-white px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.2em] text-black">
                  Error
                </span>
                {error}
              </p>
            ) : null}
          </form>
        )}
      </div>
    </section>
  );
}
