"use client";

import { useMemo, useState } from "react";
import {
  cmToIn,
  recommendGarmentSize,
  sizeCharts as fallbackCharts,
  type FitPref,
  type SizeRecommendation,
} from "@/data/size-guide";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type Charts = typeof fallbackCharts;

function withUnit(value: number, unit: "cm" | "in") {
  return `${unit === "cm" ? value : cmToIn(value)}${unit}`;
}
type Cat = keyof Charts;

export function SizeGuideClient({ charts = fallbackCharts }: { charts?: Charts }) {
  const keys = Object.keys(charts) as Cat[];
  const [cat, setCat] = useState<Cat>(keys[0] ?? "hoodies");
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const [height, setHeight] = useState("178");
  const [weight, setWeight] = useState("76");
  const [fit, setFit] = useState<FitPref>("relaxed");
  const [result, setResult] = useState<SizeRecommendation | null>(null);

  const chart = charts[cat] ?? charts[keys[0]];
  const isPants = chart.kind === "sweatpants";
  const display = useMemo(
    () =>
      chart.rows.map((row) => ({
        size: row.size,
        cells: [
          withUnit(row.length, unit),
          withUnit(row.width, unit),
          ...(isPants ? [row.weight ?? ""] : []),
        ],
      })),
    [chart, isPants, unit],
  );

  function find() {
    const h = Number(height);
    const w = Number(weight);
    if (!h || !w) return;
    setResult(recommendGarmentSize({ kind: chart.kind, heightCm: h, weightKg: w, fit }));
  }

  // Keep the recommendation in sync with the selected garment tab.
  const shown =
    result && result.kind !== chart.kind
      ? recommendGarmentSize({
          kind: chart.kind,
          heightCm: Number(height),
          weightKg: Number(weight),
          fit,
        })
      : result;
  const alt = shown?.alternative ?? null;
  const altRow = alt ? chart.rows.find((r) => r.size === alt) : null;

  return (
    <div className="mx-auto grid max-w-[var(--content-max)] grid-cols-[minmax(0,1fr)] gap-10 px-[var(--gutter)] pb-20 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-12">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-1 overflow-x-auto">
            {keys.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setCat(key)}
                className={cn(
                  "nfr-label px-3 py-2 text-fg-3",
                  cat === key && "border-b-2 border-fg-1 text-fg-1",
                )}
              >
                {charts[key].label}
              </button>
            ))}
          </div>
          <div className="inline-flex border border-line">
            {(["cm", "in"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={cn(
                  "nfr-label min-h-9 px-3",
                  unit === u ? "bg-white text-black" : "text-fg-2",
                )}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 overflow-x-auto border border-line">
          <table className="w-full min-w-[320px] text-start" data-size-chart={chart.kind}>
            <thead>
              <tr className="border-b border-line nfr-label text-fg-3">
                <th className="px-4 py-3 font-normal">Size</th>
                {chart.headers.map((h) => (
                  <th key={h} className="px-4 py-3 font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {display.map((row) => (
                <tr
                  key={row.size}
                  className={cn(
                    "border-b border-line text-sm last:border-0",
                    shown?.size === row.size && "bg-ink-900",
                  )}
                >
                  <td className="px-4 py-3 font-semibold text-fg-1">{row.size}</td>
                  {row.cells.map((c, i) => (
                    <td key={i} className="px-4 py-3 text-fg-2">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 border border-line p-5">
          <p className="nfr-label text-fg-1">How to measure</p>
          {isPants ? (
            <p className="mt-3 text-sm leading-relaxed text-fg-2">
              Lay the sweatpants flat. Length is from the waistband to the hem.
              Width is measured across the waist. Weight is the recommended body
              weight range for each size.
            </p>
          ) : (
            <p className="mt-3 text-sm leading-relaxed text-fg-2">
              Lay the garment flat. Length is measured from the top of the garment
              to the hem. Width is measured across the chest. Numbers are garment
              measurements, not body.
            </p>
          )}
        </div>
      </div>

      <aside className="min-w-0 border border-fg-1/40 p-5 shadow-[var(--glow-outline)] lg:self-start">
        <p className="inline-flex items-center gap-2 nfr-label text-fg-1">
          <Icon name="expand" size={14} />
          Fit finder
        </p>
        <p className="mt-2 text-sm text-fg-3">
          Calculated for: <span className="text-fg-1">{chart.label}</span>
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Field label="Height" htmlFor="height">
            <Input
              id="height"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              inputMode="decimal"
              placeholder="178 cm"
            />
          </Field>
          <Field label="Weight" htmlFor="weight">
            <Input
              id="weight"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              inputMode="decimal"
              placeholder="76 kg"
            />
          </Field>
        </div>
        <p className="nfr-label mt-5 text-fg-3">Preferred fit</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {(["regular", "relaxed", "extra"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFit(f)}
              className={cn(
                "nfr-label min-h-10 border px-2",
                  fit === f
                  ? "border-white bg-white text-black"
                  : "border-line-strong text-fg-2",
              )}
            >
              {f}
            </button>
          ))}
        </div>
        <Button className="mt-6 w-full" onClick={find}>
          Find my size
        </Button>

        {shown ? (
          <div className="mt-6 border-t border-line pt-6" data-fit-result={shown.kind}>
            <p className="font-display text-[64px] leading-none text-glow">{shown.size}</p>
            <p className="mt-3 text-sm text-fg-2">
              Recommended size: {fit} fit as designed.
              {alt ? ` Choose ${alt} for a regular fit.` : null}
            </p>
            <p className="mt-3 text-sm text-fg-2" data-fit-measurements>
              <span>{chart.label}</span> <span>{shown.size}</span>
              {" · "}
              <span>Length</span> <span>{withUnit(shown.length, unit)}</span>
              {" · "}
              <span>Width</span> <span>{withUnit(shown.width, unit)}</span>
              {shown.weight ? (
                <>
                  {" · "}
                  <span>Weight</span> <span>{shown.weight}</span>
                </>
              ) : null}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="nfr-label border border-white bg-white px-3 py-2 text-black">
                {shown.size} · {fit}
              </span>
              {alt ? (
                <span className="nfr-label border border-line-strong px-3 py-2 text-fg-2">
                  {alt} · regular
                  {altRow ? ` · ${withUnit(altRow.length, unit)} / ${withUnit(altRow.width, unit)}` : ""}
                </span>
              ) : null}
            </div>
            <Button href={`/shop`} className="mt-4 w-full" variant="secondary">
              Use size {shown.size}
            </Button>
            <p className="mt-4 text-center text-[11px] uppercase tracking-[0.14em] text-fg-disabled">
              Result is a suggestion based on the official NFR size chart.
            </p>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
