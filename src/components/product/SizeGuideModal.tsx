"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { sweatpantsChart } from "@/data/size-guide";

const ROWS_CM = [
  { size: "XS", chest: 104, length: 68, sleeve: 60 },
  { size: "S", chest: 110, length: 70, sleeve: 61 },
  { size: "M", chest: 116, length: 72, sleeve: 62 },
  { size: "L", chest: 122, length: 74, sleeve: 63 },
  { size: "XL", chest: 128, length: 76, sleeve: 64 },
  { size: "XXL", chest: 134, length: 78, sleeve: 65 },
] as const;

function normalizeSize(size?: string) {
  const s = size?.toUpperCase() ?? "";
  return s === "XXL" ? "2XL" : s;
}

type Props = {
  open: boolean;
  onClose: () => void;
  productName: string;
  highlightSize?: string;
  onFindSize?: () => void;
  /** When true, shows the official sweatpants chart (Length / Width / Weight). */
  isSweatpants?: boolean;
};

export function SizeGuideModal({
  open,
  onClose,
  productName,
  highlightSize,
  onFindSize,
  isSweatpants = false,
}: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [unit, setUnit] = useState<"cm" | "in">("cm");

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

  const pantsRows = (sweatpantsChart.pantsRows ?? []).map((row) =>
    unit === "cm"
      ? { ...row, lengthText: `${row.length}cm`, widthText: `${row.width}cm` }
      : {
          ...row,
          lengthText: `${Math.round((row.length / 2.54) * 10) / 10}in`,
          widthText: `${Math.round((row.width / 2.54) * 10) / 10}in`,
        },
  );

  const rows = ROWS_CM.map((row) =>
    unit === "cm"
      ? row
      : {
          size: row.size,
          chest: Math.round(row.chest / 2.54),
          length: Math.round(row.length / 2.54),
          sleeve: Math.round(row.sleeve / 2.54),
        },
  );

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

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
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
            <table className="w-full min-w-[320px] text-start text-sm">
              <thead>
                <tr className="nfr-label text-fg-3">
                  <th className="pb-3 font-semibold">Size</th>
                  {isSweatpants ? (
                    <>
                      <th className="pb-3 font-semibold">Length</th>
                      <th className="pb-3 font-semibold">Width</th>
                      <th className="pb-3 font-semibold">Weight</th>
                    </>
                  ) : (
                    <>
                      <th className="pb-3 font-semibold">Chest</th>
                      <th className="pb-3 font-semibold">Length</th>
                      <th className="pb-3 font-semibold">Sleeve</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {isSweatpants
                  ? pantsRows.map((row) => (
                      <tr
                        key={row.size}
                        className={cn(
                          "border-t border-line",
                          normalizeSize(highlightSize) === row.size && "bg-ink-900",
                        )}
                      >
                        <td className="py-3 font-semibold text-fg-1">{row.size}</td>
                        <td className="py-3 text-fg-2">{row.lengthText}</td>
                        <td className="py-3 text-fg-2">{row.widthText}</td>
                        <td className="py-3 text-fg-2">{row.weight}</td>
                      </tr>
                    ))
                  : rows.map((row) => (
                      <tr
                        key={row.size}
                        className={cn(
                          "border-t border-line",
                          highlightSize?.toUpperCase() === row.size && "bg-ink-900",
                        )}
                      >
                        <td className="py-3 font-semibold text-fg-1">{row.size}</td>
                        <td className="py-3 text-fg-2">{row.chest}</td>
                        <td className="py-3 text-fg-2">{row.length}</td>
                        <td className="py-3 text-fg-2">{row.sleeve}</td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          <div className="border border-line p-5">
            <p className="nfr-label text-fg-1">How to measure</p>
            <p className="mt-3 text-sm leading-relaxed text-fg-3">
              {isSweatpants
                ? "Length, waistband to hem · Width, across the waist · Weight, recommended body weight range."
                : "A Chest, pit to pit ×2 · B Length, high shoulder to hem · C Sleeve, shoulder seam to cuff."}
            </p>
            {isSweatpants ? null : (
            <div className="mt-6 flex min-h-40 items-center justify-center border border-dashed border-line-strong text-center text-[11px] uppercase tracking-[0.16em] text-fg-disabled">
              Diagram placeholder — final line art to follow
            </div>
          )}
          </div>
        </div>

        <p className="mt-8 text-center text-[12px] text-fg-3">
          {isSweatpants
            ? "Between sizes? Choose by your weight range."
            : "Between sizes? Size down for a regular fit. Measurements are placeholders until the tech pack is final."}
        </p>
      </div>
    </div>
  );
}
