"use client";

import { Button } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const ref = error.digest ? `NFR-500-${error.digest.slice(0, 4).toUpperCase()}` : "NFR-500-0000";

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="nfr-smoke nfr-smoke-top !opacity-35" />
        <div className="nfr-smoke nfr-smoke-bottom" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center px-[var(--gutter)] py-20 text-center md:py-28">
        <p
          className="font-display text-[clamp(80px,20vw,180px)] leading-none text-glow"
          style={{
            WebkitTextStroke: "1px rgba(255,255,255,0.85)",
            color: "transparent",
            textShadow: "var(--glow-text)",
          }}
          aria-hidden
        >
          500
        </p>
        <p className="nfr-label mt-2 text-fg-3">Error 500 — Server error</p>
        <h1 className="font-display nfr-display-m mt-4 text-glow">
          Something broke on our side
        </h1>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-fg-3 md:text-[15px]">
          Our team has been notified. Your bag is saved — try again in a moment.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button type="button" onClick={reset}>
            Try again
          </Button>
          <Button href="/" variant="secondary">
            Back to home
          </Button>
        </div>
        <p className="nfr-label mt-8 text-fg-disabled">Error ref — {ref}</p>
      </div>
    </div>
  );
}
