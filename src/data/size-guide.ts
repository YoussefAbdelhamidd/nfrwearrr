export type SizeRow = {
  size: string;
  chest: number;
  length: number;
  sleeve: number;
};

/** Sweatpants chart: garment length & width in cm plus the recommended body weight range. */
export type PantsSizeRow = {
  size: string;
  length: number;
  width: number;
  weight: string;
};

export type SizeChart = {
  label: string;
  headers: [string, string, string];
  rows: SizeRow[];
  /** Present only for the sweatpants chart (Length / Width / Weight). */
  pantsRows?: PantsSizeRow[];
};

/** Official NFR Sweatpants size chart (M, L, XL, 2XL). */
export const sweatpantsChart: SizeChart = {
  label: "Sweatpants",
  headers: ["Length", "Width", "Weight"],
  rows: [],
  pantsRows: [
    { size: "M", length: 107, width: 52, weight: "55–70kg" },
    { size: "L", length: 109, width: 52, weight: "70–85kg" },
    { size: "XL", length: 110, width: 56, weight: "85–100kg" },
    { size: "2XL", length: 111, width: 56, weight: "100–120kg" },
  ],
};

export const sizeCharts: Record<"hoodies" | "sweatpants" | "tees", SizeChart> = {
  hoodies: {
    label: "Hoodies",
    headers: ["Chest", "Length", "Sleeve"],
    rows: [
      { size: "XS", chest: 112, length: 68, sleeve: 60 },
      { size: "S", chest: 116, length: 70, sleeve: 62 },
      { size: "M", chest: 120, length: 72, sleeve: 64 },
      { size: "L", chest: 126, length: 74, sleeve: 66 },
      { size: "XL", chest: 132, length: 76, sleeve: 68 },
      { size: "XXL", chest: 138, length: 78, sleeve: 70 },
    ],
  },
  sweatpants: sweatpantsChart,
  tees: {
    label: "Tees",
    headers: ["Chest", "Length", "Sleeve"],
    rows: [
      { size: "XS", chest: 104, length: 66, sleeve: 20 },
      { size: "S", chest: 108, length: 68, sleeve: 21 },
      { size: "M", chest: 112, length: 70, sleeve: 22 },
      { size: "L", chest: 118, length: 72, sleeve: 23 },
      { size: "XL", chest: 124, length: 74, sleeve: 24 },
      { size: "XXL", chest: 130, length: 76, sleeve: 25 },
    ],
  },
};

export function cmToIn(cm: number) {
  return Math.round((cm / 2.54) * 10) / 10;
}

export function recommendSize(
  heightCm: number,
  weightKg: number,
  fit: "regular" | "relaxed" | "extra",
) {
  let index = 2;
  if (heightCm >= 188 || weightKg >= 90) index = 4;
  else if (heightCm >= 182 || weightKg >= 82) index = 3;
  else if (heightCm >= 175 || weightKg >= 74) index = 2;
  else if (heightCm >= 168 || weightKg >= 66) index = 1;
  else index = 0;

  if (fit === "relaxed") index += 1;
  if (fit === "extra") index += 2;
  if (fit === "regular" && weightKg < 70) index = Math.max(0, index - 1);

  const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
  return sizes[Math.min(index, sizes.length - 1)] ?? "M";
}
