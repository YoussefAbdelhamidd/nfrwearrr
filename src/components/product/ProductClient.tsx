"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { FREE_SHIPPING_THRESHOLD } from "@/data/navigation";
import { findVariant, formatPrice, type Product, type ProductColor } from "@/lib/catalog";
import { useCart } from "@/components/cart/CartProvider";
import { ProductViewer3D } from "@/components/product/ProductViewer3D";
import { FitFinderModal } from "@/components/product/FitFinderModal";
import { ProductReviews } from "@/components/product/ProductReviews";
import { ProductZoom } from "@/components/product/ProductZoom";
import { SizeGuideModal } from "@/components/product/SizeGuideModal";
import { ProductCard } from "@/components/shop/ProductCard";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { track } from "@/lib/analytics";

export function ProductClient({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const { addItem, openCart } = useCart();
  const [index, setIndex] = useState(0);
  const [size, setSize] = useState(product.sizes[0] ?? "");
  const [color, setColor] = useState<ProductColor | undefined>(product.colors[0]);
  const [qty, setQty] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [fitOpen, setFitOpen] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState("");
  const [notifyDone, setNotifyDone] = useState(false);
  const [mode, setMode] = useState<"2d" | "3d">("2d");

  const image = product.images[index] ?? product.images[0];
  const show3d = mode === "3d" && Boolean(product.glbSrc);
  const variant = color
    ? findVariant(product, color.label, size)
    : (product.variants.find((item) => item.sizeName === size) ??
      product.variants[0] ??
      null);
  const unitPrice = variant?.price ?? product.price;
  const currency = variant?.currency ?? product.currency;
  const inStock = variant ? variant.inStock : product.variants.some((v) => v.inStock);
  const sizeSoldOut = Boolean(
    size &&
      product.variants.some((v) => v.sizeName === size) &&
      !product.variants.some(
        (v) =>
          v.sizeName === size &&
          (!color || v.colorName === color.label) &&
          v.inStock,
      ),
  );
  const lowStock = useMemo(() => {
    if (!inStock || sizeSoldOut) return false;
    const stocked = product.variants.filter(
      (v) =>
        v.sizeName === size &&
        (!color || v.colorName === color.label) &&
        v.inStock,
    ).length;
    return stocked > 0 && stocked <= 1;
  }, [color, inStock, product.variants, size, sizeSoldOut]);

  const displayName = product.name.replace(/^NFR\s+/i, "");
  const colorLabel = color?.label ?? variant?.colorName ?? "";

  function addToBag() {
    if (!variant || sizeSoldOut || !inStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: unitPrice,
      currency,
      image: product.images[0]?.src ?? "",
      size,
      color: colorLabel,
      quantity: qty,
      variantId: variant.id,
    });
    void track("add_to_cart", {
      slug: product.slug,
      size,
      color: colorLabel,
      quantity: qty,
    });
    openCart();
  }

  function sizeAvailable(s: string) {
    return product.variants.some(
      (v) =>
        v.sizeName === s &&
        (!color || v.colorName === color.label) &&
        v.inStock,
    );
  }

  return (
    <>
      <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pt-6 md:pt-8">
        <nav aria-label="Breadcrumb" className="nfr-label text-fg-3">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-fg-1">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href="/shop" className="hover:text-fg-1">
                Shop
              </Link>
            </li>
            {product.category ? (
              <>
                <li aria-hidden>/</li>
                <li>
                  <Link
                    href={`/shop?category=${encodeURIComponent(product.categorySlug || product.category)}`}
                    className="hover:text-fg-1"
                  >
                    {product.category}
                  </Link>
                </li>
              </>
            ) : null}
            <li aria-hidden>/</li>
            <li className="text-fg-2">
              {displayName}
              {colorLabel ? ` — ${colorLabel}` : ""}
            </li>
          </ol>
        </nav>
      </div>

      <div className="mx-auto grid max-w-[var(--content-max)] gap-8 px-[var(--gutter)] py-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:py-10">
        {/* Gallery */}
        <div className="grid gap-3 lg:grid-cols-[72px_1fr]">
          <div className="order-2 flex gap-2 overflow-x-auto lg:order-1 lg:flex-col lg:overflow-visible">
            {product.images.map((img, i) => (
              <button
                key={img.src + i}
                type="button"
                onClick={() => {
                  setIndex(i);
                  setMode("2d");
                }}
                className={cn(
                  "relative h-20 w-16 shrink-0 border bg-ink-900",
                  i === index && mode === "2d"
                    ? "border-fg-1 shadow-[var(--glow-sm)]"
                    : "border-line",
                )}
                aria-label={`View image ${i + 1}`}
              >
                <Image src={img.src} alt="" fill className="object-cover" sizes="64px" />
              </button>
            ))}
          </div>

          <div className="relative order-1 aspect-[4/5] overflow-hidden bg-ink-900 lg:order-2 lg:aspect-auto lg:min-h-[640px]">
            {product.badge === "NEW" ? (
              <span className="absolute left-4 top-4 z-10">
                <Badge>New</Badge>
              </span>
            ) : null}

            {product.glbSrc ? (
              <div className="absolute left-4 top-4 z-10 flex border border-line bg-ink-1000/80">
                <button
                  type="button"
                  className={cn(
                    "px-3 py-2 nfr-label",
                    mode === "2d" ? "text-fg-1" : "text-fg-3",
                  )}
                  onClick={() => setMode("2d")}
                >
                  2D
                </button>
                <button
                  type="button"
                  className={cn(
                    "px-3 py-2 nfr-label",
                    mode === "3d" ? "text-fg-1" : "text-fg-3",
                  )}
                  onClick={() => {
                    setMode("3d");
                    void track("product_3d_open", { slug: product.slug });
                  }}
                >
                  3D
                </button>
              </div>
            ) : null}

            {show3d && product.glbSrc ? (
              <ProductViewer3D
                glbSrc={product.glbSrc}
                posterSrc={image?.src}
                alt={product.name}
                className="h-full w-full"
              />
            ) : image ? (
              <>
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  priority
                  className="object-cover object-center"
                  sizes="(max-width:1024px) 100vw, 55vw"
                />
                <button
                  type="button"
                  className="absolute bottom-4 right-4 z-10 border border-line-strong bg-ink-1000/80 px-3 py-2 nfr-label text-fg-1 focus-ring"
                  onClick={() => setZoomOpen(true)}
                >
                  Click to zoom
                </button>
              </>
            ) : null}
          </div>
        </div>

        {/* Buy box */}
        <div>
          <p className="nfr-label text-fg-3">
            {product.eyebrow || `${product.category || "Core"} collection`}
          </p>
          <h1 className="font-display nfr-display-s mt-3 text-glow">{displayName}</h1>
          {colorLabel ? (
            <p className="mt-2 nfr-label text-fg-2">{colorLabel}</p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <p className="text-xl font-semibold text-fg-1">
              {formatPrice(unitPrice, currency)}
            </p>
            <button
              type="button"
              className="inline-flex items-center gap-2 text-sm text-fg-3 hover:text-fg-1"
              onClick={() =>
                document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" })
              }
            >
              <span className="text-fg-1">★★★★★</span>
              <span>4.8</span>
              <span>(126)</span>
            </button>
          </div>
          <p className="mt-2 text-[12px] text-fg-3">
            Price includes VAT. Shipping calculated at checkout.
          </p>

          {product.colors.length > 0 ? (
            <div className="mt-8">
              <p className="nfr-label text-fg-3">Color — {colorLabel}</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {product.colors.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={c.label}
                    aria-pressed={color?.id === c.id}
                    onClick={() => setColor(c)}
                    className={cn(
                      "size-9 rounded-full border-2",
                      color?.id === c.id
                        ? "border-fg-1 shadow-[var(--glow-sm)]"
                        : "border-line-strong",
                    )}
                    style={{ backgroundColor: c.hex || "#111" }}
                  />
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <p className="nfr-label text-fg-3">
                Size{size ? ` — ${size}` : ""}
              </p>
              <div className="flex gap-4">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 nfr-label text-fg-1 hover:text-fg-2"
                  onClick={() => setFitOpen(true)}
                >
                  <Icon name="expand" size={14} />
                  Find my size
                </button>
                <button
                  type="button"
                  className="nfr-label text-fg-1 underline-offset-4 hover:underline"
                  onClick={() => setSizeGuideOpen(true)}
                >
                  Size guide
                </button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {product.sizes.map((s) => {
                const available = sizeAvailable(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSize(s);
                      setNotifyDone(false);
                    }}
                    disabled={!available && false}
                    className={cn(
                      "relative min-h-11 border text-sm font-semibold uppercase tracking-wider transition-[box-shadow,background-color]",
                      size === s
                        ? "border-white bg-white text-black shadow-[var(--glow-sm)]"
                        : "border-line-strong text-fg-1 hover:shadow-[var(--glow-outline)]",
                      !available && "text-fg-disabled after:absolute after:inset-x-2 after:top-1/2 after:h-px after:bg-fg-disabled after:content-['']",
                    )}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-[12px] text-fg-3">
              Oversized fit — model is 185 cm wearing L. (placeholder)
            </p>
          </div>

          <div className="mt-6">
            {sizeSoldOut ? (
              <p className="inline-flex items-center gap-2 nfr-label text-fg-1">
                <Icon name="close" size={14} />
                <span className="line-through">{size} is sold out</span>
              </p>
            ) : lowStock ? (
              <p className="inline-flex flex-wrap items-center gap-2">
                <Badge>Only 3 left</Badge>
                <span className="nfr-label text-fg-2">Low stock in {size}</span>
              </p>
            ) : (
              <p className="inline-flex items-center gap-2 nfr-label text-fg-1">
                <Icon name="check" size={14} />
                In stock — ships in 24h
              </p>
            )}
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="inline-flex items-center border border-line">
              <button
                type="button"
                className="flex h-12 w-11 items-center justify-center text-fg-1 focus-ring"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Icon name="minus" size={16} />
              </button>
              <span className="w-8 text-center text-sm">{qty}</span>
              <button
                type="button"
                className="flex h-12 w-11 items-center justify-center text-fg-1 focus-ring"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(10, q + 1))}
              >
                <Icon name="plus" size={16} />
              </button>
            </div>
          </div>

          {sizeSoldOut ? (
            <div className="mt-6 border border-line p-4">
              <p className="nfr-label text-fg-1">Notify me when {size} is back</p>
              <p className="mt-2 text-sm text-fg-3">
                One email when it restocks. Nothing else.
              </p>
              {notifyDone ? (
                <p className="mt-4 nfr-label text-fg-2" role="status">
                  You’re on the list for {size}.
                </p>
              ) : (
                <form
                  className="mt-4 flex gap-0"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!notifyEmail.trim()) return;
                    setNotifyDone(true);
                    setNotifyEmail("");
                  }}
                >
                  <Input
                    type="email"
                    required
                    placeholder="Email address"
                    value={notifyEmail}
                    onChange={(e) => setNotifyEmail(e.target.value)}
                    className="min-h-12 flex-1 border-r-0"
                  />
                  <Button type="submit" variant="secondary" className="min-h-12 shrink-0 px-4">
                    Notify me
                  </Button>
                </form>
              )}
              <Button variant="ghost" className="mt-4 w-full opacity-50" disabled>
                Sold out
              </Button>
            </div>
          ) : (
            <div className="mt-6 flex gap-3">
              <Button
                variant="primary"
                className="flex-1"
                disabled={!variant}
                onClick={addToBag}
              >
                Add to bag — {formatPrice(unitPrice * qty, currency)}
              </Button>
              <button
                type="button"
                className="flex h-12 w-12 items-center justify-center border border-line-strong text-fg-1 focus-ring"
                aria-label="Save to wishlist"
                title="Wishlist coming when account backend is connected"
              >
                <Icon name="heart" />
              </button>
            </div>
          )}

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {[
              { icon: "truck" as const, text: `Free shipping over ${formatPrice(FREE_SHIPPING_THRESHOLD)}` },
              { icon: "bag" as const, text: "Cash on delivery available" },
              { icon: "layers" as const, text: "30-day free returns" },
              { icon: "lock" as const, text: "Secure checkout" },
            ].map((item) => (
              <li key={item.text} className="flex items-start gap-3 text-sm text-fg-2">
                <Icon name={item.icon} size={16} className="mt-0.5 text-fg-1" />
                <span>{item.text}</span>
              </li>
            ))}
          </ul>

          <Accordion
            className="mt-10"
            items={[
              {
                id: "description",
                title: "Description",
                content: product.description || "Details coming soon.",
              },
              {
                id: "fabric",
                title: "Fabric & fit",
                content: (
                  <ul className="space-y-2">
                    {(product.materials.length ? product.materials : product.fit).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                    {product.materials.length === 0 && product.fit.length === 0
                      ? "Fabric and fit specs are placeholders until confirmed."
                      : null}
                  </ul>
                ),
              },
              {
                id: "care",
                title: "Care",
                content: (
                  <ul className="space-y-2">
                    {(product.details.length
                      ? product.details
                      : ["Machine wash cold", "Do not bleach", "Hang dry"]
                    ).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ),
              },
              {
                id: "shipping",
                title: "Shipping, COD & returns",
                content: (
                  <p>
                    Cash on delivery available across Egypt. Free shipping over{" "}
                    {formatPrice(FREE_SHIPPING_THRESHOLD)}. 30-day returns on
                    unworn items with tags.
                  </p>
                ),
              },
            ]}
          />
        </div>
      </div>

      <div id="reviews">
        <ProductReviews productName={product.name} sizes={product.sizes} />
      </div>

      {related.length > 0 ? (
        <section className="border-t border-line">
          <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-12 md:py-16">
            <div className="mb-8 flex items-end justify-between gap-4 border-b border-line pb-4">
              <h2 className="nfr-label text-fg-1">Complete the look</h2>
              <Link href="/shop" className="nfr-label text-fg-2 hover:text-fg-1">
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <ProductZoom
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        images={product.images}
        index={index}
        onIndexChange={setIndex}
      />
      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        productName={product.name}
        highlightSize={size}
        onFindSize={() => {
          setSizeGuideOpen(false);
          setFitOpen(true);
        }}
      />
      <FitFinderModal
        open={fitOpen}
        onClose={() => setFitOpen(false)}
        sizes={product.sizes}
        onUseSize={(s) => setSize(s)}
      />
    </>
  );
}
