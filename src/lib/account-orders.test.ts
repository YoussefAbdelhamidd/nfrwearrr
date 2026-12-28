import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { mapApiOrder, type ApiOrder } from "./account-orders";
import { resolveOrderImages } from "./order-images";
import { BUNDLES } from "@/data/bundles";

const products = [
  ["nfr-light-gray-sweatpants", "NFR Light Gray Sweatpants", "NFR-LIGHTGRAYSWEATPANTS-LIGHTGRAY-L"],
  ["nfr-midnight-blue-sweatpants", "NFR Midnight Blue Sweatpants", "NFR-MIDNIGHTBLUESWEATPANTS-MIDNIGHTBL-M"],
  ["nfr-black-crewneck", "NFR Black Crewneck", "NFR-BLACKCREWNECK-BLACK-L"],
  ["nfr-black-sweatpants", "NFR Black Sweatpants", "NFR-BLACKSWEATPANTS-BLACK-L"],
  ["nfr-burgundy-double-zip-up-hoodie", "NFR Burgundy Double Zip-Up Hoodie", "NFR-BURGUNDYDOUBLEZIPUPHOODIE-BURGUNDY-2XL"],
  ["nfr-black-double-zip-up-hoodie", "NFR Black Double Zip-Up Hoodie", "NFR-BLACKDOUBLEZIPUPHOODIE-BLACK-M"],
];

describe("order item images", () => {
  it.each(products)("resolves %s by slug, SKU and title", (slug, name, sku) => {
    for (const item of [{ product_slug: slug }, { sku }, { name }]) {
      const result = resolveOrderImages(item);
      expect(result.visuals).toHaveLength(1);
      expect(result.visuals[0].src).toBe("/images/thumbnails/" + slug + ".webp");
      expect(existsSync(join(process.cwd(), "public", result.visuals[0].src))).toBe(true);
      expect(existsSync(join(process.cwd(), "public", result.visuals[0].fallback))).toBe(true);
      expect(result.href).toBe("/product/" + slug);
    }
  });

  it.each(BUNDLES.map((b) => [b.slug, b] as const))("resolves bundle %s", (slug, bundle) => {
    for (const item of [{ bundle_slug: slug }, { name: bundle.name }]) {
      const result = resolveOrderImages(item);
      expect(result.visuals.map((v) => v.src)).toEqual([
        "/images/thumbnails/" + bundle.top.defaultSlug + ".webp",
        "/images/thumbnails/" + bundle.bottom.defaultSlug + ".webp",
      ]);
      expect(result.href).toBe("/bundles/" + slug);
    }
  });

  it("uses actual bundle components and never guesses an unrelated garment", () => {
    const result = resolveOrderImages({
      bundle_slug: "double-zip-hoodie-sweatpants",
      components: [
        { sku: "NFR-BLACKDOUBLEZIPUPHOODIE-BLACK-M" },
        { sku: "NFR-MIDNIGHTBLUESWEATPANTS-MIDNIGHTBL-M" },
      ],
    });
    expect(result.visuals.map((v) => v.src)).toEqual([
      "/images/thumbnails/nfr-black-double-zip-up-hoodie.webp",
      "/images/thumbnails/nfr-midnight-blue-sweatpants.webp",
    ]);
    expect(resolveOrderImages({ name: "Unknown product", sku: "OTHER" }).visuals).toEqual([]);
  });

  it("matches renamed products through the live catalog", () => {
    const result = resolveOrderImages({ sku: "CUSTOM-1" }, [{
      id: "4", slug: "nfr-black-crewneck", name: "Renamed", skus: ["CUSTOM-1"], image: "",
    }]);
    expect(result.href).toBe("/product/nfr-black-crewneck");
  });
});

const order: ApiOrder = {
  id: 10,
  order_number: "NFR-TEST",
  status: "pending_confirmation",
  currency: "EGP",
  placed_at: "2026-12-27T23:30:48+00:00",
  item_count: 1,
  payment: { method: "cod", status: "unpaid" },
  totals: { subtotal: "1600.00", discount_total: "160.00", shipping_total: "65.00", tax_total: "0.00", grand_total: "1505.00" },
  shipping_address: { full_name: "Test Customer", phone: "01000000000", line1: "Street 1", city: "Cairo", governorate: "Cairo" },
  items: [{ id: 1, sku: products[3][2], name: products[3][1], color: "Black", size: "L", quantity: 2, unit_price: "800.00" }],
  status_events: [{ status: "pending_confirmation", occurred_at: null }],
};

describe("mapApiOrder", () => {
  it("preserves recorded amounts, quantities, variants and Cairo dates", () => {
    const mapped = mapApiOrder(order, true);
    expect(mapped).toMatchObject({
      number: "NFR-TEST", status: "pending_confirmation", itemCount: 2,
      subtotal: 1600, discount: 160, shipping: 65, total: 1505, codFee: 0,
      currency: "EGP", placedAt: "28 Dec 2026", paymentLabel: "Pay on delivery",
    });
    expect(mapped.items[0]).toMatchObject({ color: "Black", size: "L", qty: 2, unitPrice: 800, lineTotal: 1600 });
    expect(mapped.shippingAddress.lines).toEqual(["Street 1", "Cairo"]);
    expect(mapped.tracker.find((s) => s.id === "packed")?.state).toBe("todo");
  });

  it("uses actual status events for delivery and cancellation", () => {
    const delivered = mapApiOrder({
      ...order, status: "delivered", payment: { method: "instapay", status: "paid" },
      status_events: [{ status: "delivered", occurred_at: "2026-12-29T10:00:00Z" }],
    }, true);
    expect(delivered.paymentLabel).toBe("InstaPay");
    expect(delivered.tracker.find((s) => s.id === "delivered")).toMatchObject({ state: "done", date: "29 Dec 2026" });

    const cancelled = mapApiOrder({ ...order, status: "cancelled" }, true);
    expect(cancelled.tracker[1]).toMatchObject({ id: "cancelled", date: "—" });
  });

  it("does not invent a payment method or COD fee", () => {
    const mapped = mapApiOrder({ ...order, payment: null }, true);
    expect(mapped.paymentMethod).toBe("unknown");
    expect(mapped.paymentLabel).toBe("Not specified");
    expect(mapped.codFee).toBe(0);
  });
});
