"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import {
  chartForGarment,
  recommendGarmentSize,
  type FitPref,
  type GarmentKind,
  type SizeRecommendation,
} from "@/data/size-guide";

type Props = {
  open: boolean;
  onClose: () => void;
  sizes?: string[];
  onUseSize: (size: string) => void;
  /** Which official chart the calculation uses (the product's own garment). */
  garment?: GarmentKind;
};

export function FitFinderModal({ open, onClose, onUseSize, garment = "zipup" }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [height, setHeight] = useState("178");
  const [weight, setWeight] = useState("76");
  const [fit, setFit] = useState<FitPref>("relaxed");
  const [result, setResult] = useState<SizeRecommendation | null>(null);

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

  const chart = chartForGarment(garment);

  function run() {
    const h = Number(height);
    const w = Number(weight);
    if (!h || !w) return;
    setResult(
      recommendGarmentSize({ kind: garment, heightCm: h, weightKg: w, fit }),
    );
  }

  const alt = result?.alternative ?? null;
  const altRow = alt ? chart.rows.find((r) => r.size === alt) : null;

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
            <p className="mt-1 text-sm text-fg-3">
              Calculated for: <span className="text-fg-1">{chart.label}</span>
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
                ["relaxed", "Relaxed"],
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
          <div className="mt-8 border border-line p-5" data-fit-result={result.kind}>
            <div className="flex items-start gap-4">
              <span className="font-display text-[72px] leading-none text-glow">{result.size}</span>
              <div>
                <p className="nfr-label text-fg-1">Recommended size</p>
                <p className="mt-2 text-sm text-fg-3">
                  {fit === "regular"
                    ? "True-to-size suggestion."
                    : `${fit[0].toUpperCase()}${fit.slice(1)} fit as designed.${
                        alt ? ` Choose ${alt} for a regular fit.` : ""
                      }`}
                </p>
                <p className="mt-2 text-sm text-fg-2" data-fit-measurements>
                  <span>{chart.label}</span> <span>{result.size}</span>
                  {" · "}
                  <span>Length</span> <span>{result.length}cm</span>
                  {" · "}
                  <span>Width</span> <span>{result.width}cm</span>
                  {result.weight ? (
                    <>
                      {" · "}
                      <span>Weight</span> <span>{result.weight}</span>
                    </>
                  ) : null}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="border border-fg-1 bg-white px-3 py-1.5 nfr-label text-black shadow-[var(--glow-sm)]">
                    {result.size} — {fit}
                  </span>
                  {alt ? (
                    <button
                      type="button"
                      className="border border-line-strong px-3 py-1.5 nfr-label text-fg-1"
                      onClick={() =>
                        altRow &&
                        setResult({
                          ...result,
                          size: alt,
                          length: altRow.length,
                          width: altRow.width,
                          weight: altRow.weight,
                          alternative: null,
                        })
                      }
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
                onUseSize(result.size);
                onClose();
              }}
            >
              Use size {result.size}
            </Button>
            <p className="mt-4 text-center text-[11px] uppercase tracking-[0.14em] text-fg-disabled">
              Result is a suggestion based on the official NFR size chart.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
