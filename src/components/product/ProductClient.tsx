"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { FREE_SHIPPING_THRESHOLD } from "@/data/navigation";
import { findVariant, formatPrice, type Product, type ProductColor } from "@/lib/catalog";
import { useCart } from "@/components/cart/CartProvider";
import { ProductViewer3D } from "@/components/product/ProductViewer3D";
import { FitFinderModal } from "@/components/product/FitFinderModal";
import { ProductReviews } from "@/components/product/ProductReviews";
import { IrlAlbum } from "@/components/product/IrlAlbum";
import { ProductZoom } from "@/components/product/ProductZoom";
import { SizeGuideModal } from "@/components/product/SizeGuideModal";
import { garmentKindForProduct } from "@/data/size-guide";
import { ProductCard } from "@/components/shop/ProductCard";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { addToWishlist } from "@/app/actions/wishlist";
import { track } from "@/lib/analytics";

// NFR Wear's full size run. The backend only lists sizes that are in stock,
// so any size missing from a product's variants is shown as "Out of stock".
const STANDARD_SIZES = ["M", "L", "XL", "2XL"];
const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "2XL", "XXL", "3XL"];

function normalizeSize(s: string) {
  const upper = s.trim().toUpperCase();
  return upper === "XXL" ? "2XL" : upper;
}

/** Every standard size, in order, plus any extra size the product itself lists. */
function allSizesFor(productSizes: string[]) {
  const result = [...STANDARD_SIZES];
  for (const s of productSizes) {
    const n = normalizeSize(s);
    if (n && !result.includes(n)) result.push(n);
  }
  return result.sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a);
    const ib = SIZE_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
}

export function ProductClient({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const { addItem, openCart } = useCart();
  const [index, setIndex] = useState(0);
  // No preselect: the shopper picks a size (only the fit finder's "Use size" preselects).
  const [size, setSize] = useState("");
  const [sizeError, setSizeError] = useState(false);
  const [color, setColor] = useState<ProductColor | undefined>(product.colors[0]);
  const qty = 1;
  const sizesRef = useRef<HTMLDivElement>(null);
  const buyRef = useRef<HTMLDivElement>(null);
  const slidesRef = useRef<HTMLDivElement>(null);
  const [showSticky, setShowSticky] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [fitOpen, setFitOpen] = useState(false);
  const [mode, setMode] = useState<"2d" | "3d">("2d");
  // Natural width/height ratio of each gallery image, so the frame can hug the photo.
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const rememberRatio = (src: string) => (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (!img.naturalWidth || !img.naturalHeight) return;
    const ratio = img.naturalWidth / img.naturalHeight;
    setRatios((prev) => (prev[src] === ratio ? prev : { ...prev, [src]: ratio }));
  };
  const [wishSaved, setWishSaved] = useState(false);
  const [wishMessage, setWishMessage] = useState<string | null>(null);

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

  const colorLabel = color?.label ?? variant?.colorName ?? "";
  // "Core Hoodie — Black" → "Core Hoodie"; the colour is shown on its own line.
  const baseName = product.name.replace(/^NFR\s+/i, "");
  const colorSuffix = baseName.match(/\s+[—-]\s+([^—-]+)$/);
  const displayName =
    colorSuffix && colorLabel && colorSuffix[1].trim().toLowerCase() === colorLabel.toLowerCase()
      ? baseName.slice(0, colorSuffix.index)
      : baseName;
  const eyebrow = product.eyebrow || product.category || "Core";
  const eyebrowLabel = /collection/i.test(eyebrow) ? eyebrow : `${eyebrow} collection`;

  useEffect(() => {
    const el = buyRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => {
      setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const displaySizes = allSizesFor(product.sizes);

  function sizeAvailable(s: string) {
    const target = normalizeSize(s);
    return product.variants.some(
      (v) =>
        normalizeSize(v.sizeName) === target &&
        (!color || v.colorName === color.label) &&
        v.inStock,
    );
  }

  function chooseSize(s: string) {
    // Out-of-stock sizes are shown but can never be selected.
    if (!sizeAvailable(s)) return;
    setSize(s);
    setSizeError(false);
  }

  function addToBag() {
    if (!size) {
      setSizeError(true);
      sizesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      sizesRef.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
      return;
    }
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

  async function saveWishlist() {
    setWishMessage(null);
    const result = await addToWishlist(product.id);
    if (!result.ok) {
      setWishMessage(result.message);
      return;
    }
    setWishSaved(true);
    void track("add_to_wishlist", { slug: product.slug });
  }

  return (
    <>
      <div className="mx-auto hidden max-w-[var(--content-max)] px-[var(--gutter)] pt-8 lg:block">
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
            <li className="text-fg-2" data-no-translate>
              {displayName}
              {colorLabel ? ` — ${colorLabel}` : ""}
            </li>
          </ol>
        </nav>
      </div>

      <div className="mx-auto grid max-w-[var(--content-max)] grid-cols-[minmax(0,1fr)] gap-6 px-[var(--gutter)] pb-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:py-10">
        {/* Gallery */}
        <div className="relative -mx-[var(--gutter)] min-w-0 overflow-hidden bg-[#0b0b0d] lg:hidden">
          {show3d && product.glbSrc ? (
            <div className="relative z-[2] aspect-[3/4]">
              <ProductViewer3D
                glbSrc={product.glbSrc}
                posterSrc={image?.src}
                alt={product.name}
                className="h-full w-full"
              />
            </div>
          ) : (
            <div
              ref={slidesRef}
              className="relative z-[2] flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              onScroll={(e) => {
                const el = e.currentTarget;
                const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
                if (i !== index) setIndex(i);
              }}
              aria-roledescription="carousel"
              aria-label={`${displayName} images`}
            >
              {product.images.map((img, i) => (
                <button
                  key={img.src + i}
                  type="button"
                  className="relative w-full shrink-0 snap-center"
                  style={{ aspectRatio: ratios[img.src] ?? 3 / 4 }}
                  onClick={() => {
                    setIndex(i);
                    setZoomOpen(true);
                  }}
                  aria-label={`Image ${i + 1} of ${product.images.length}, open zoom`}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    priority={i === 0}
                    quality={95}
                    className="object-contain object-center drop-shadow-[0_18px_32px_rgba(0,0,0,0.55)]"
                    sizes="100vw"
                    onLoad={rememberRatio(img.src)}
                  />
                </button>
              ))}
            </div>
          )}
          {product.badge === "NEW" ? (
            <span className="pointer-events-none absolute start-5 top-4 z-10">
              <Badge>New</Badge>
            </span>
          ) : null}
          {product.glbSrc ? (
            <div className="absolute bottom-4 start-5 z-10 flex border border-line bg-ink-1000/80">
              {(["2d", "3d"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={cn("min-h-11 px-3 nfr-label", mode === m ? "text-fg-1" : "text-fg-3")}
                  onClick={() => setMode(m)}
                >
                  {m.toUpperCase()}
                </button>
              ))}
            </div>
          ) : null}
          {!show3d && product.images.length > 1 ? (
            <>
              <p className="pointer-events-none absolute end-5 top-4 z-10 nfr-label text-fg-1" aria-live="polite">
                {index + 1} / {product.images.length}
              </p>
              <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center gap-2" aria-hidden>
                {product.images.map((img, i) => (
                  <span
                    key={img.src + i}
                    className={cn(
                      "h-[2px] transition-[width]",
                      i === index ? "w-6 bg-fg-1 shadow-[var(--glow-sm)]" : "w-3 bg-fg-3",
                    )}
                  />
                ))}
              </div>
            </>
          ) : null}
        </div>

        <div className="hidden min-w-0 gap-3 lg:grid lg:grid-cols-[72px_1fr]">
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
                  "relative h-20 w-16 shrink-0 border bg-white/[0.03]",
                  i === index && mode === "2d"
                    ? "border-fg-1 shadow-[var(--glow-sm)]"
                    : "border-line",
                )}
                aria-label={`View image ${i + 1}`}
              >
                <Image src={img.src} alt="" fill className="object-contain" sizes="64px" />
              </button>
            ))}
          </div>

          <div
            className={cn(
              "relative order-1 self-start overflow-hidden border border-line/60 bg-[#0b0b0d] lg:order-2",
              show3d && product.glbSrc && "aspect-[3/4]",
            )}
            style={
              show3d && product.glbSrc
                ? undefined
                : { aspectRatio: (image && ratios[image.src]) || 3 / 4 }
            }
          >
              {product.badge === "NEW" ? (
              <span className="absolute start-4 top-4 z-10">
                <Badge>New</Badge>
              </span>
            ) : null}

            {product.glbSrc ? (
              <div className="absolute start-4 top-4 z-10 flex border border-line bg-ink-1000/80">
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
              <div className="relative z-[2] h-full w-full">
                <ProductViewer3D
                  glbSrc={product.glbSrc}
                  posterSrc={image?.src}
                  alt={product.name}
                  className="h-full w-full"
                />
              </div>
            ) : image ? (
              <>
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  priority
                  quality={95}
                  className="z-[2] object-contain object-center drop-shadow-[0_20px_36px_rgba(0,0,0,0.55)]"
                  sizes="(max-width:1024px) 100vw, 60vw"
                  onLoad={rememberRatio(image.src)}
                />
                <button
                  type="button"
                  className="absolute bottom-4 end-4 z-10 border border-line-strong bg-ink-1000/80 px-3 py-2 nfr-label text-fg-1 focus-ring"
                  onClick={() => setZoomOpen(true)}
                >
                  Click to zoom
                </button>
              </>
            ) : null}
          </div>
        </div>

        {/* Buy box */}
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="mb-4 nfr-label text-fg-3 lg:hidden">
            <Link href="/shop" className="hover:text-fg-1">
              Shop
            </Link>
            {product.category ? (
              <>
                <span aria-hidden className="mx-2">/</span>
                <Link
                  href={`/shop?category=${encodeURIComponent(product.categorySlug || product.category)}`}
                  className="hover:text-fg-1"
                >
                  {product.category}
                </Link>
              </>
            ) : null}
          </nav>
          <p className="nfr-label text-fg-3">
            {eyebrowLabel}
          </p>
          <h1 className="font-display nfr-display-s mt-3 text-glow" data-no-translate>{displayName}</h1>
          {colorLabel ? (
            <p className="mt-2 nfr-label text-fg-2">{colorLabel}</p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xl font-semibold text-fg-1">
              {formatPrice(unitPrice, currency)}
            </p>
            <a
              href="#reviews"
              className="inline-flex min-h-11 items-center gap-2 text-sm text-fg-2 hover:text-fg-1"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" });
              }}
              aria-label="Rated 4.8 out of 5 from 126 reviews. Go to reviews"
            >
              <span className="tracking-[0.1em] text-fg-1" aria-hidden>★★★★★</span>
              <span className="underline underline-offset-4">4.8 (126)</span>
            </a>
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

          <div className="mt-8" ref={sizesRef}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <p className="nfr-label text-fg-3" id="pdp-size-label">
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
            <div
              className="grid grid-cols-4 gap-1.5 sm:gap-2"
              role="group"
              aria-labelledby="pdp-size-label"
              aria-describedby={sizeError ? "pdp-size-error" : undefined}
            >
              {displaySizes.map((s) => {
                const available = sizeAvailable(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => chooseSize(s)}
                    disabled={!available}
                    aria-disabled={!available}
                    aria-pressed={available ? size === s : undefined}
                    aria-label={available ? s : `${s}, Out of stock`}
                    className={cn(
                      "relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 border px-1 py-2 text-sm font-semibold uppercase tracking-wider transition-[box-shadow,background-color]",
                      size === s && available
                        ? "border-white bg-white text-black shadow-[var(--glow-sm)]"
                        : sizeError
                          ? "border-fg-1 text-fg-1"
                          : "border-line-strong text-fg-1 hover:shadow-[var(--glow-outline)]",
                      !available &&
                        "cursor-not-allowed border-line bg-ink-900/40 text-fg-3 hover:shadow-none",
                    )}
                  >
                    <span className={cn(!available && "line-through decoration-fg-3/70")}>
                      {s}
                    </span>
                    {!available ? (
                      <span className="max-w-full whitespace-nowrap text-[9px] font-medium normal-case leading-none tracking-normal text-fg-3 sm:text-[10px]">
                        Out of stock
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            {sizeError ? (
              <p
                id="pdp-size-error"
                role="alert"
                className="mt-3 inline-flex items-center gap-2 text-sm text-fg-1"
              >
                <Badge tone="solid">Error</Badge>
                Select a size
              </p>
            ) : null}
            <p className="mt-3 text-[12px] text-fg-3">
              Relaxed fit — model is 185 cm wearing L.
            </p>
          </div>

          <div className="mt-6">
            {!size ? (
              <p className="nfr-label text-fg-3">Select a size to check stock</p>
            ) : sizeSoldOut ? (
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

          {sizeSoldOut ? (
            <div className="mt-6">
              <Button variant="ghost" className="w-full opacity-50" disabled>
                Sold out{size ? ` — ${size}` : ""}
              </Button>
            </div>
          ) : (
            <div className="mt-6 flex gap-3" ref={buyRef}>
              <Button
                variant="primary"
                className="flex-1"
                disabled={Boolean(size) && !variant}
                onClick={addToBag}
              >
                Add to bag — {formatPrice(unitPrice * qty, currency)}
              </Button>
              <button
                type="button"
                className="flex h-12 w-12 items-center justify-center border border-line-strong text-fg-1 focus-ring"
                aria-label="Save to wishlist"
                title={wishSaved ? "Saved to wishlist" : "Save to wishlist"}
                onClick={() => void saveWishlist()}
              >
                <Icon name="heart" />
              </button>
            </div>
          )}
          {wishMessage ? <p className="mt-2 text-sm text-fg-1">{wishMessage}</p> : null}
          {wishSaved ? <p className="mt-2 text-sm text-fg-3">Saved to wishlist.</p> : null}

          <ul className="mt-8 grid gap-3 border-t border-line pt-6">
            {[
              { icon: "truck" as const, text: `Free shipping over ${formatPrice(FREE_SHIPPING_THRESHOLD)}` },
              { icon: "bag" as const, text: "Cash on delivery available" },
              { icon: "layers" as const, text: "15-day size exchanges" },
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
                    {formatPrice(FREE_SHIPPING_THRESHOLD)}. Size exchanges within 15
                    days of delivery on unworn items with tags. Returns and refunds only for
                    manufacturing defects or order mistakes.
                  </p>
                ),
              },
            ]}
          />
        </div>
      </div>

      <IrlAlbum productSlug={product.slug} productName={product.name} />

      <div id="reviews">
        <ProductReviews productSlug={product.slug} productName={product.name} sizes={product.sizes} />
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

      {showSticky && !sizeSoldOut ? (
        <div className="fixed inset-x-0 bottom-0 z-[var(--z-header)] border-t border-line-strong bg-ink-1000/95 px-[var(--gutter)] py-3 backdrop-blur lg:hidden">
          <div className="flex items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="truncate nfr-label text-fg-3">
                {size ? [colorLabel, size].filter(Boolean).join(" / ") : "Select a size"}
              </p>
              <p className="mt-1 text-[15px] font-semibold text-fg-1">
                {formatPrice(unitPrice * qty, currency)}
              </p>
            </div>
            <Button
              variant="primary"
              className="min-h-12 flex-[1.4] whitespace-nowrap px-4"
              disabled={Boolean(size) && !variant}
              onClick={addToBag}
            >
              Add to bag
            </Button>
          </div>
        </div>
      ) : null}

      <ProductZoom
        open={zoomOpen}
        onClose={() => {
          setZoomOpen(false);
          const el = slidesRef.current;
          if (el) el.scrollTo({ left: index * el.clientWidth });
        }}
        images={product.images}
        index={index}
        onIndexChange={setIndex}
      />
      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        productName={product.name}
        highlightSize={size}
        garment={garmentKindForProduct(product)}
        onFindSize={() => {
          setSizeGuideOpen(false);
          setFitOpen(true);
        }}
      />
      <FitFinderModal
        open={fitOpen}
        onClose={() => setFitOpen(false)}
        sizes={product.sizes}
        garment={garmentKindForProduct(product)}
        onUseSize={(s) => chooseSize(s)}
      />
    </>
  );
}
