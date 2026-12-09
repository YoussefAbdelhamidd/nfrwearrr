import { describe, expect, it } from "vitest";
import { findVariant, formatPrice, mapProduct, planCartReconcile } from "@/lib/catalog";

const hoodie = {
  id: 4,
  slug: "nfr-essential-hoodie",
  name: "NFR ESSENTIAL HOODIE",
  eyebrow: "NFR — ESSENTIALS",
  category: { slug: "hoodies", name: "Hoodies" },
  is_featured: true,
  is_new: true,
  variants: [
    {
      id: 18,
      sku: "HOOD-BLK-M",
      color: { code: "black", name: "Black", hex: "#0a0a0a" },
      size: { code: "m", name: "M" },
      regular_price: "1290.00",
      sale_price: null,
      currency: "EGP",
      available: 3,
      in_stock: true,
    },
    {
      id: 19,
      sku: "HOOD-BLK-L",
      color: { code: "black", name: "Black", hex: "#0a0a0a" },
      size: { code: "l", name: "L" },
      regular_price: "1290.00",
      sale_price: "1100.00",
      currency: "EGP",
      available: 0,
      in_stock: false,
    },
  ],
  media: [{ url: "https://cdn.example/hoodie.png", alt: "Hoodie", role: "primary" }],
};

describe("mapProduct", () => {
  it("uses backend EGP variant prices instead of a fixed USD amount", () => {
    const product = mapProduct(hoodie);
    expect(product).not.toBeNull();
    expect(product?.currency).toBe("EGP");
    expect(product?.price).toBe(1100);
    expect(product?.variants.find((variant) => variant.id === 18)?.price).toBe(1290);
    expect(formatPrice(product?.price ?? 0, product?.currency)).toContain("1,100");
    expect(product?.price).not.toBe(129);
  });

  it("keeps the variant id for the selected color and size", () => {
    const product = mapProduct(hoodie)!;
    expect(findVariant(product, "Black", "M")?.id).toBe(18);
    expect(findVariant(product, "Black", "XL")).toBeNull();
  });
});

describe("planCartReconcile", () => {
  it("does not post a line again when the remote quantity already matches", () => {
    const plan = planCartReconcile(
      [{ variantId: 18, quantity: 2 }],
      [{ id: 7, variant_id: 18, quantity: 2 }],
    );
    expect(plan).toEqual({ create: [], update: [], remove: [] });
  });

  it("sets an absolute quantity instead of adding on top of the existing line", () => {
    const plan = planCartReconcile(
      [{ variantId: 18, quantity: 2 }],
      [{ id: 7, variant_id: 18, quantity: 1 }],
    );
    expect(plan.create).toEqual([]);
    expect(plan.update).toEqual([{ id: 7, quantity: 2 }]);
  });

  it("removes remote lines that are no longer in the bag", () => {
    const plan = planCartReconcile([], [{ id: 7, variant_id: 18, quantity: 1 }]);
    expect(plan.remove).toEqual([7]);
  });
});
