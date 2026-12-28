export type CatalogSize = "M" | "L" | "XL" | "2XL";

export const CATALOG_SIZES: CatalogSize[] = ["M", "L", "XL", "2XL"];

export type FitPref = "regular" | "relaxed" | "extra";

export type GarmentKind = "zipup" | "crewneck" | "sweatpants";

/** Top (crewneck / zip-up hoodie) chart row: garment length & width in cm. */
export type TopSizeRow = {
  size: CatalogSize;
  length: number;
  width: number;
};

/** Sweatpants chart: garment length & width in cm plus the recommended body weight range. */
export type PantsSizeRow = {
  size: CatalogSize;
  length: number;
  width: number;
  weight: string;
};

export type ChartRow = {
  size: CatalogSize;
  length: number;
  width: number;
  weight?: string;
};

export type SizeChart = {
  kind: GarmentKind;
  label: string;
  headers: string[];
  rows: ChartRow[];
};

/** Official NFR Crewneck Sweatshirt size chart (M, L, XL, 2XL), garment cm. */
export const crewneckRows: TopSizeRow[] = [
  { size: "M", length: 64, width: 59 },
  { size: "L", length: 66, width: 61 },
  { size: "XL", length: 68, width: 63 },
  { size: "2XL", length: 70, width: 65 },
];

/** Official NFR Zip-Up Hoodie size chart (M, L, XL, 2XL), garment cm. */
export const zipUpRows: TopSizeRow[] = [
  { size: "M", length: 61, width: 58 },
  { size: "L", length: 63, width: 60 },
  { size: "XL", length: 65, width: 62 },
  { size: "2XL", length: 67, width: 64 },
];

/** Official NFR Sweatpants size chart (M, L, XL, 2XL). */
export const sweatpantsRows: PantsSizeRow[] = [
  { size: "M", length: 107, width: 52, weight: "55–70kg" },
  { size: "L", length: 109, width: 52, weight: "70–85kg" },
  { size: "XL", length: 110, width: 56, weight: "85–100kg" },
  { size: "2XL", length: 111, width: 56, weight: "100–120kg" },
];

export const zipUpChart: SizeChart = {
  kind: "zipup",
  label: "Zip-Up Hoodies",
  headers: ["Length", "Width"],
  rows: zipUpRows,
};

export const crewneckChart: SizeChart = {
  kind: "crewneck",
  label: "Crewnecks",
  headers: ["Length", "Width"],
  rows: crewneckRows,
};

export const sweatpantsChart: SizeChart = {
  kind: "sweatpants",
  label: "Sweatpants",
  headers: ["Length", "Width", "Weight"],
  rows: sweatpantsRows,
};

export const sizeCharts: Record<"hoodies" | "crewnecks" | "sweatpants", SizeChart> = {
  hoodies: zipUpChart,
  crewnecks: crewneckChart,
  sweatpants: sweatpantsChart,
};

export function chartForGarment(kind: GarmentKind): SizeChart {
  if (kind === "crewneck") return crewneckChart;
  if (kind === "sweatpants") return sweatpantsChart;
  return zipUpChart;
}

/** Work out which official chart belongs to a product. */
export function garmentKindForProduct(product: {
  slug?: string | null;
  name?: string | null;
  category?: string | null;
  categorySlug?: string | null;
}): GarmentKind {
  const slug = product.slug ?? "";
  const name = product.name ?? "";
  const category = `${product.categorySlug ?? ""} ${product.category ?? ""}`;
  if (/sweatpants|pants/i.test(slug) || /sweatpants|pants/i.test(category)) return "sweatpants";
  if (/crew\s*-?\s*neck/i.test(`${slug} ${name}`) || /crewneck/i.test(category)) return "crewneck";
  return "zipup";
}

export function cmToIn(cm: number) {
  return Math.round((cm / 2.54) * 10) / 10;
}

export function normalizeSize(size?: string | null): string {
  const s = (size ?? "").trim().toUpperCase();
  return s === "XXL" ? "2XL" : s;
}

function clampIndex(i: number) {
  return Math.max(0, Math.min(CATALOG_SIZES.length - 1, i));
}

/**
 * Base ("relaxed", as designed) crewneck size from body height and weight.
 * The crewneck is the reference top: it is the longer and wider of the two tops.
 */
export function baseTopIndex(heightCm: number, weightKg: number): number {
  let index: number;
  if (weightKg < 70) index = 0;
  else if (weightKg < 85) index = 1;
  else if (weightKg < 100) index = 2;
  else index = 3;

  // Height nudges the size for taller / shorter bodies.
  if (heightCm >= 188) index += 1;
  else if (heightCm >= 180 && weightKg < 70) index += 1;
  else if (heightCm < 168 && weightKg >= 70 && weightKg < 100) index -= 1;
  else if (heightCm < 165 && weightKg < 70) index -= 1;
  return clampIndex(index);
}

/** Sweatpants base size from the official weight ranges (a boundary goes to the larger size). */
export function basePantsIndex(weightKg: number): number {
  if (weightKg < 70) return 0;
  if (weightKg < 85) return 1;
  if (weightKg < 100) return 2;
  return 3;
}

function fitOffset(fit: FitPref) {
  if (fit === "regular") return -1;
  if (fit === "extra") return 1;
  return 0;
}

/**
 * The zip-up hoodie is about one size shorter in length (and 1 cm narrower)
 * than the crewneck of the same label: zip-up L 63/60 ≈ crewneck M 64/59,
 * zip-up XL 65/62 ≈ crewneck L 66/61, zip-up 2XL 67/64 ≈ crewneck XL 68/63.
 * So for the same body and fit, the zip-up recommendation is one label up.
 */
export const ZIPUP_SIZE_OFFSET = 1;

export type SizeRecommendation = {
  size: CatalogSize;
  kind: GarmentKind;
  length: number;
  width: number;
  weight?: string;
  /** One size down, offered as the regular-fit alternative. */
  alternative: CatalogSize | null;
};

export function recommendGarmentSize(input: {
  kind: GarmentKind;
  heightCm: number;
  weightKg: number;
  fit: FitPref;
  /** Sizes offered by the product, if known. The result is kept within these. */
  availableSizes?: string[];
}): SizeRecommendation {
  const { kind, heightCm, weightKg, fit } = input;
  let index: number;
  if (kind === "sweatpants") {
    index = basePantsIndex(weightKg);
  } else {
    index = baseTopIndex(heightCm, weightKg);
    if (kind === "zipup") index += ZIPUP_SIZE_OFFSET;
  }
  index = clampIndex(index + fitOffset(fit));

  const available = (input.availableSizes ?? [])
    .map(normalizeSize)
    .filter((s): s is CatalogSize => (CATALOG_SIZES as string[]).includes(s));
  if (available.length > 0 && !available.includes(CATALOG_SIZES[index])) {
    // Nearest offered size; ties go to the larger size.
    let best = available[0];
    let bestDist = Infinity;
    for (const s of available) {
      const i = CATALOG_SIZES.indexOf(s);
      const dist = Math.abs(i - index);
      if (dist < bestDist || (dist === bestDist && i > CATALOG_SIZES.indexOf(best))) {
        best = s;
        bestDist = dist;
      }
    }
    index = CATALOG_SIZES.indexOf(best);
  }

  const size = CATALOG_SIZES[index];
  const row = chartForGarment(kind).rows.find((r) => r.size === size)!;
  const down = index > 0 ? CATALOG_SIZES[index - 1] : null;
  const alternative =
    fit !== "regular" && down && (available.length === 0 || available.includes(down)) ? down : null;

  return {
    size,
    kind,
    length: row.length,
    width: row.width,
    weight: row.weight,
    alternative,
  };
}

/** Backwards-compatible helper: recommends a crewneck size. */
export function recommendSize(heightCm: number, weightKg: number, fit: FitPref) {
  return recommendGarmentSize({ kind: "crewneck", heightCm, weightKg, fit }).size;
}
