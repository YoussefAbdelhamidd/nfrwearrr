"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import {
  chartForGarment,
  cmToIn,
  normalizeSize,
  sizeCharts,
  type GarmentKind,
} from "@/data/size-guide";

type Props = {
  open: boolean;
  onClose: () => void;
  productName: string;
  highlightSize?: string;
  onFindSize?: () => void;
  /** Which official chart to show first (the product's own garment). */
  garment?: GarmentKind;
  /** @deprecated Use garment="sweatpants". */
  isSweatpants?: boolean;
};

const TABS = [sizeCharts.hoodies, sizeCharts.crewnecks, sizeCharts.sweatpants];

export function SizeGuideModal({
  open,
  onClose,
  productName,
  highlightSize,
  onFindSize,
  garment,
  isSweatpants = false,
}: Props) {
  const initial: GarmentKind = garment ?? (isSweatpants ? "sweatpants" : "zipup");
  const closeRef = useRef<HTMLButtonElement>(null);
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const [kind, setKind] = useState<GarmentKind>(initial);

  // Re-open on the product's own chart (adjust state during render, no effect).
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setKind(initial);
  }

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

  const chart = chartForGarment(kind);
  const isPants = kind === "sweatpants";
  const fmt = (cm: number) => (unit === "cm" ? `${cm}cm` : `${cmToIn(cm)}in`);
  const highlight = normalizeSize(highlightSize);

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Size guide">
      <button type="button" className="absolute inset-0 bg-black/80" aria-label="Close" onClick={onClose} />
      <div className="relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-fg-1/40 bg-ink-1000 p-6 shadow-[var(--glow-outline)] md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="nfr-label text-fg-3">Size guide</p>
            <h2 className="font-display mt-2 text-[36px] leading-none text-glow md:text-[48px]">
              {productName.replace(/^NFR\s+/i, "")}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center text-fg-1 focus-ring"
            aria-label="Close size guide"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="mt-6 flex gap-1 overflow-x-auto" role="tablist" aria-label="Size guide">
          {TABS.map((tab) => (
            <button
              key={tab.kind}
              type="button"
              role="tab"
              aria-selected={kind === tab.kind}
              onClick={() => setKind(tab.kind)}
              className={cn(
                "nfr-label whitespace-nowrap px-3 py-2 text-fg-3",
                kind === tab.kind && "border-b-2 border-fg-1 text-fg-1",
              )}
            >
              {tab.label}
              {tab.kind === initial ? " •" : ""}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex border border-line-strong">
            {(["cm", "in"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={cn(
                  "min-h-10 min-w-14 nfr-label",
                  unit === u ? "bg-white text-black" : "text-fg-1",
                )}
              >
                {u}
              </button>
            ))}
          </div>
          {onFindSize ? (
            <button
              type="button"
              onClick={onFindSize}
              className="inline-flex items-center gap-2 nfr-label text-fg-1 hover:text-fg-2"
            >
              <Icon name="expand" size={14} />
              Find my size →
            </button>
          ) : null}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[320px] text-start text-sm" data-size-chart={kind}>
              <thead>
                <tr className="nfr-label text-fg-3">
                  <th className="pb-3 font-semibold">Size</th>
                  {chart.headers.map((h) => (
                    <th key={h} className="pb-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chart.rows.map((row) => (
                  <tr
                    key={row.size}
                    className={cn(
                      "border-t border-line",
                      kind === initial && highlight === row.size && "bg-ink-900",
                    )}
                  >
                    <td className="py-3 font-semibold text-fg-1">{row.size}</td>
                    <td className="py-3 text-fg-2">{fmt(row.length)}</td>
                    <td className="py-3 text-fg-2">{fmt(row.width)}</td>
                    {isPants ? <td className="py-3 text-fg-2">{row.weight}</td> : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border border-line p-5">
            <p className="nfr-label text-fg-1">How to measure</p>
            <p className="mt-3 text-sm leading-relaxed text-fg-3">
              {isPants
                ? "Length, waistband to hem · Width, across the waist · Weight, recommended body weight range."
                : "Length, top of the garment to hem · Width, across the chest."}
            </p>
          </div>
        </div>

        <p className="mt-8 text-center text-[12px] text-fg-3">
          {isPants
            ? "Between sizes? Choose by your weight range."
            : "Between sizes? Size down for a regular fit."}
        </p>
      </div>
    </div>
  );
}
