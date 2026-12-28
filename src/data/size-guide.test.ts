import { describe, expect, it } from "vitest";
import {
  CATALOG_SIZES,
  crewneckChart,
  garmentKindForProduct,
  recommendGarmentSize,
  sizeCharts,
  sweatpantsChart,
  zipUpChart,
} from "@/data/size-guide";

describe("official size charts", () => {
  it("uses the real crewneck measurements", () => {
    expect(crewneckChart.rows.map((r) => [r.size, r.length, r.width])).toEqual([
      ["M", 64, 59],
      ["L", 66, 61],
      ["XL", 68, 63],
      ["2XL", 70, 65],
    ]);
  });

  it("uses the real zip-up hoodie measurements", () => {
    expect(zipUpChart.rows.map((r) => [r.size, r.length, r.width])).toEqual([
      ["M", 61, 58],
      ["L", 63, 60],
      ["XL", 65, 62],
      ["2XL", 67, 64],
    ]);
  });

  it("keeps the sweatpants chart unchanged", () => {
    expect(sweatpantsChart.rows).toEqual([
      { size: "M", length: 107, width: 52, weight: "55–70kg" },
      { size: "L", length: 109, width: 52, weight: "70–85kg" },
      { size: "XL", length: 110, width: 56, weight: "85–100kg" },
      { size: "2XL", length: 111, width: 56, weight: "100–120kg" },
    ]);
  });

  it("lists zip-up hoodies, crewnecks and sweatpants as separate charts", () => {
    expect(Object.values(sizeCharts).map((c) => c.label)).toEqual([
      "Zip-Up Hoodies",
      "Crewnecks",
      "Sweatpants",
    ]);
    expect(JSON.stringify(sizeCharts)).not.toMatch(/oversiz/i);
  });
});

describe("garment detection", () => {
  it("maps products to their own chart", () => {
    expect(garmentKindForProduct({ slug: "nfr-black-crewneck", categorySlug: "hoodies" })).toBe("crewneck");
    expect(garmentKindForProduct({ slug: "nfr-black-double-zip-up-hoodie", categorySlug: "hoodies" })).toBe("zipup");
    expect(garmentKindForProduct({ slug: "nfr-burgundy-double-zip-up-hoodie", categorySlug: "hoodies" })).toBe("zipup");
    expect(garmentKindForProduct({ slug: "nfr-black-sweatpants", categorySlug: "sweatpants" })).toBe("sweatpants");
  });
});

describe("find my size", () => {
  const bodies = [
    [155, 50],
    [165, 62],
    [172, 70],
    [178, 76],
    [182, 84],
    [186, 92],
    [190, 105],
    [195, 125],
  ] as const;

  it("only recommends real catalog sizes", () => {
    for (const kind of ["crewneck", "zipup", "sweatpants"] as const) {
      for (const fit of ["regular", "relaxed", "extra"] as const) {
        for (const [h, w] of bodies) {
          const r = recommendGarmentSize({ kind, heightCm: h, weightKg: w, fit });
          expect(CATALOG_SIZES).toContain(r.size);
          if (r.alternative) expect(CATALOG_SIZES).toContain(r.alternative);
        }
      }
    }
  });

  it("returns the recommended size's real garment measurements", () => {
    const crew = recommendGarmentSize({ kind: "crewneck", heightCm: 178, weightKg: 76, fit: "relaxed" });
    const crewRow = crewneckChart.rows.find((r) => r.size === crew.size)!;
    expect([crew.length, crew.width]).toEqual([crewRow.length, crewRow.width]);

    const zip = recommendGarmentSize({ kind: "zipup", heightCm: 178, weightKg: 76, fit: "relaxed" });
    const zipRow = zipUpChart.rows.find((r) => r.size === zip.size)!;
    expect([zip.length, zip.width]).toEqual([zipRow.length, zipRow.width]);
  });

  it("sizes the shorter, narrower zip-up one label above the crewneck", () => {
    const crew = recommendGarmentSize({ kind: "crewneck", heightCm: 178, weightKg: 76, fit: "relaxed" });
    const zip = recommendGarmentSize({ kind: "zipup", heightCm: 178, weightKg: 76, fit: "relaxed" });
    expect(crew.size).toBe("L");
    expect(zip.size).toBe("XL");
    expect([crew.length, crew.width]).toEqual([66, 61]);
    expect([zip.length, zip.width]).toEqual([65, 62]);
  });

  it("uses the sweatpants weight ranges", () => {
    const at = (w: number) =>
      recommendGarmentSize({ kind: "sweatpants", heightCm: 178, weightKg: w, fit: "relaxed" });
    expect(at(60).size).toBe("M");
    expect(at(70).size).toBe("L");
    expect(at(80).size).toBe("L");
    expect(at(85).size).toBe("XL");
    expect(at(95).size).toBe("XL");
    expect(at(100).size).toBe("2XL");
    expect(at(115).size).toBe("2XL");
    expect(at(80).weight).toBe("70–85kg");
    expect([at(80).length, at(80).width]).toEqual([109, 52]);
  });

  it("adjusts for the preferred fit within M–2XL", () => {
    const crew = (fit: "regular" | "relaxed" | "extra") =>
      recommendGarmentSize({ kind: "crewneck", heightCm: 178, weightKg: 76, fit }).size;
    expect(crew("regular")).toBe("M");
    expect(crew("relaxed")).toBe("L");
    expect(crew("extra")).toBe("XL");
    expect(recommendGarmentSize({ kind: "crewneck", heightCm: 155, weightKg: 50, fit: "regular" }).size).toBe("M");
    expect(recommendGarmentSize({ kind: "zipup", heightCm: 195, weightKg: 125, fit: "extra" }).size).toBe("2XL");
  });

});
