"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type FitPref = "regular" | "oversized" | "extra";

type Props = {
  open: boolean;
  onClose: () => void;
  sizes: string[];
  onUseSize: (size: string) => void;
};

function recommend(heightCm: number, weightKg: number, fit: FitPref, sizes: string[]) {
  // Placeholder rules until size chart is final
  let index = 2; // default toward M
  if (heightCm >= 188 || weightKg >= 90) index = 4;
  else if (heightCm >= 182 || weightKg >= 82) index = 3;
  else if (heightCm >= 175 || weightKg >= 74) index = 2;
  else if (heightCm >= 168 || weightKg >= 66) index = 1;
  else index = 0;

  if (fit === "oversized") index += 1;
  if (fit === "extra") index += 2;
  if (fit === "regular" && weightKg < 70) index = Math.max(0, index - 1);

  const ordered = ["XS", "S", "M", "L", "XL", "XXL"].filter((s) =>
    sizes.map((x) => x.toUpperCase()).includes(s),
  );
  const fallback = sizes.length ? sizes : ["M"];
  const pool = ordered.length ? ordered : fallback;
  return pool[Math.min(index, pool.length - 1)] ?? pool[0];
}

export function FitFinderModal({ open, onClose, sizes, onUseSize }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [height, setHeight] = useState("178");
  const [weight, setWeight] = useState("76");
  const [fit, setFit] = useState<FitPref>("oversized");
  const [result, setResult] = useState<string | null>(null);
  const [alt, setAlt] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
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

  function run() {
    const h = Number(height);
    const w = Number(weight);
    if (!h || !w) return;
    const size = recommend(h, w, fit, sizes);
    setResult(size);
    const ordered = ["XS", "S", "M", "L", "XL", "XXL"];
    const i = ordered.indexOf(size.toUpperCase());
    const down = i > 0 ? ordered[i - 1] : null;
    setAlt(fit !== "regular" && down && sizes.map((s) => s.toUpperCase()).includes(down) ? down : null);
  }

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Fit finder">
      <button type="button" className="absolute inset-0 bg-black/80" aria-label="Close" onClick={onClose} />
      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto border border-fg-1/40 bg-ink-1000 p-6 shadow-[var(--glow-outline)] md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 nfr-label text-fg-1">
              <Icon name="expand" size={14} />
              Fit finder
            </p>
            <p className="mt-2 text-sm text-fg-3">
              Three answers, one size. Based on garment measurements, not guesses.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center text-fg-1 focus-ring"
            aria-label="Close fit finder"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="nfr-label text-fg-3">Height</span>
            <div className="mt-2 flex border border-line-strong">
              <input
                value={height}
                onChange={(e) => setHeight(e.target.value.replace(/[^\d]/g, ""))}
                className="min-h-12 w-full bg-transparent px-3 text-sm outline-none"
                inputMode="numeric"
                aria-label="Height in cm"
              />
              <span className="flex items-center px-3 nfr-label text-fg-3">CM</span>
            </div>
          </label>
          <label className="block">
            <span className="nfr-label text-fg-3">Weight</span>
            <div className="mt-2 flex border border-line-strong">
              <input
                value={weight}
                onChange={(e) => setWeight(e.target.value.replace(/[^\d]/g, ""))}
                className="min-h-12 w-full bg-transparent px-3 text-sm outline-none"
                inputMode="numeric"
                aria-label="Weight in kg"
              />
              <span className="flex items-center px-3 nfr-label text-fg-3">KG</span>
            </div>
          </label>
        </div>

        <div className="mt-6">
          <p className="nfr-label text-fg-3">Preferred fit</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(
              [
                ["regular", "Regular"],
                ["oversized", "Oversized"],
                ["extra", "Extra"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFit(key)}
                className={cn(
                  "min-h-11 border nfr-label transition-[box-shadow,background-color]",
                  fit === key
                    ? "border-white bg-white text-black shadow-[var(--glow-btn)]"
                    : "border-line-strong text-fg-1",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <Button type="button" className="mt-8 w-full" onClick={run}>
          Find my size
        </Button>

        {result ? (
          <div className="mt-8 border border-line p-5">
            <div className="flex items-start gap-4">
              <span className="font-display text-[72px] leading-none text-glow">{result}</span>
              <div>
                <p className="nfr-label text-fg-1">Recommended size</p>
                <p className="mt-2 text-sm text-fg-3">
                  {fit === "regular"
                    ? "True-to-size suggestion."
                    : `${fit[0].toUpperCase()}${fit.slice(1)} fit as designed.${
                        alt ? ` Choose ${alt} for a regular fit.` : ""
                      }`}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="border border-fg-1 bg-white px-3 py-1.5 nfr-label text-black shadow-[var(--glow-sm)]">
                    {result} — {fit}
                  </span>
                  {alt ? (
                    <button
                      type="button"
                      className="border border-line-strong px-3 py-1.5 nfr-label text-fg-1"
                      onClick={() => setResult(alt)}
                    >
                      {alt} — Regular
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
            <Button
              type="button"
              variant="secondary"
              className="mt-6 w-full"
              onClick={() => {
                onUseSize(result);
                onClose();
              }}
            >
              Use size {result}
            </Button>
            <p className="mt-4 text-center text-[11px] uppercase tracking-[0.14em] text-fg-disabled">
              Result is a suggestion — rules and ranges are a placeholder until the size
              chart is final.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
