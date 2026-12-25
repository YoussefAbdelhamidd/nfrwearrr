"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  colorInfoForProduct,
  resolveBundlePricing,
  type BundleDefinition,
} from "@/data/bundles";
import { FREE_SHIPPING_THRESHOLD } from "@/data/navigation";
import { findVariant, formatPrice, type Product } from "@/lib/catalog";
import { useCart } from "@/components/cart/CartProvider";
import { ProductZoom } from "@/components/product/ProductZoom";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type Props = {
  bundle: BundleDefinition;
  tops: Product[];
  bottoms: Product[];
  otherBundle: BundleDefinition | null;
};

function firstAvailableSize(product: Product | undefined): string {
  if (!product) return "";
  const inStock = product.variants.find((v) => v.inStock);
  return inStock?.sizeName ?? product.sizes[0] ?? "";
}

function productThumbnail(product: Product): string {
  return product.cardImage?.src ?? product.images[0]?.src ?? "/images/p-hoodie-black.webp";
}

export function BundleDetailClient({ bundle, tops, bottoms, otherBundle }: Props) {
  const { addItems } = useCart();

  const defaultTop =
    tops.find((p) => p.slug === bundle.top.defaultSlug) ?? tops[0];
  const defaultBottom =
    bottoms.find((p) => p.slug === bundle.bottom.defaultSlug) ?? bottoms[0];

  const [index, setIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const [topSlug, setTopSlug] = useState<string>(defaultTop?.slug ?? "");
  const [bottomSlug, setBottomSlug] = useState<string>(defaultBottom?.slug ?? "");

  const [topSize, setTopSize] = useState<string>(() => firstAvailableSize(defaultTop));
  const [bottomSize, setBottomSize] = useState<string>(() => firstAvailableSize(defaultBottom));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const slidesRef = useRef<HTMLDivElement>(null);
  const topSectionRef = useRef<HTMLDivElement>(null);
  const bottomSectionRef = useRef<HTMLDivElement>(null);

  const selectedTop = useMemo(
    () => tops.find((p) => p.slug === topSlug) ?? tops[0],
    [tops, topSlug],
  );
  const selectedBottom = useMemo(
    () => bottoms.find((p) => p.slug === bottomSlug) ?? bottoms[0],
    [bottoms, bottomSlug],
  );

  const topColor = selectedTop ? colorInfoForProduct(selectedTop) : { label: "", hex: "#111" };
  const bottomColor = selectedBottom
    ? colorInfoForProduct(selectedBottom)
    : { label: "", hex: "#111" };

  const topVariant = selectedTop
    ? findVariant(selectedTop, topColor.label, topSize) ??
      selectedTop.variants.find((v) => v.sizeName === topSize) ??
      null
    : null;
  const bottomVariant = selectedBottom
    ? findVariant(selectedBottom, bottomColor.label, bottomSize) ??
      selectedBottom.variants.find((v) => v.sizeName === bottomSize) ??
      null
    : null;

  const topPrice = topVariant?.price ?? selectedTop?.price ?? 0;
  const bottomPrice = bottomVariant?.price ?? selectedBottom?.price ?? 0;
  const currency = topVariant?.currency ?? selectedTop?.currency ?? "EGP";
  const pricing = resolveBundlePricing(bundle, topPrice, bottomPrice);

  const topInStock = Boolean(topVariant?.inStock);
  const bottomInStock = Boolean(bottomVariant?.inStock);
  const canAdd = Boolean(selectedTop && selectedBottom && topVariant && bottomVariant && topInStock && bottomInStock);

  const image = bundle.images[index] ?? bundle.images[0];

  function handleSelectTop(slug: string) {
    setTopSlug(slug);
    setErrorMsg(null);
    const next = tops.find((p) => p.slug === slug);
    if (!next) return;
    const stillValid = next.variants.some((v) => v.sizeName === topSize && v.inStock);
    if (!stillValid) {
      setTopSize(firstAvailableSize(next));
    }
  }

  function handleSelectBottom(slug: string) {
    setBottomSlug(slug);
    setErrorMsg(null);
    const next = bottoms.find((p) => p.slug === slug);
    if (!next) return;
    const stillValid = next.variants.some((v) => v.sizeName === bottomSize && v.inStock);
    if (!stillValid) {
      setBottomSize(firstAvailableSize(next));
    }
  }

  function goToSlide(nextIndex: number) {
    const safe = (nextIndex + bundle.images.length) % bundle.images.length;
    setIndex(safe);
    const rail = slidesRef.current;
    if (rail) {
      rail.scrollTo({ left: safe * rail.clientWidth, behavior: "smooth" });
    }
  }

  function onAddBundle() {
    if (!selectedTop || !topVariant || !topInStock) {
      setErrorMsg("Please select an in-stock top size.");
      topSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!selectedBottom || !bottomVariant || !bottomInStock) {
      setErrorMsg("Please select an in-stock sweatpants size.");
      bottomSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setErrorMsg(null);
    addItems([
      {
        productId: selectedTop.id,
        slug: selectedTop.slug,
        name: selectedTop.name,
        price: topPrice,
        currency,
        image: productThumbnail(selectedTop),
        size: topVariant.sizeName,
        color: topColor.label,
        variantId: topVariant.id,
        quantity: 1,
      },
      {
        productId: selectedBottom.id,
        slug: selectedBottom.slug,
        name: selectedBottom.name,
        price: bottomPrice,
        currency,
        image: productThumbnail(selectedBottom),
        size: bottomVariant.sizeName,
        color: bottomColor.label,
        variantId: bottomVariant.id,
        quantity: 1,
      },
    ]);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2000);
  }

  return (
    <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-20 pt-6 md:pb-28 md:pt-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-fg-3">
        <Link href="/" className="transition-colors hover:text-fg-1">
          Home
        </Link>
        <span aria-hidden>/</span>
        <Link href="/bundles" className="transition-colors hover:text-fg-1">
          Bundles
        </Link>
        <span aria-hidden>/</span>
        <span className="text-fg-1">{bundle.shortName}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Gallery Column */}
        <div className="lg:col-span-7">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-[78px_1fr] md:gap-4">
            {/* Desktop vertical thumbnails */}
            <div className="order-2 hidden max-h-[680px] flex-col gap-2.5 overflow-y-auto pe-1 md:order-1 md:flex">
              {bundle.images.map((img, i) => (
                <button
                  key={img.src}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={cn(
                    "relative aspect-[3/4] w-full shrink-0 overflow-hidden border bg-white/[0.03] transition-all focus-ring",
                    i === index
                      ? "border-fg-1 opacity-100"
                      : "border-line opacity-55 hover:opacity-90",
                  )}
                  aria-label={`View look ${i + 1}`}
                  aria-current={i === index}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    quality={75}
                    className="object-contain object-center"
                    sizes="80px"
                  />
                </button>
              ))}
            </div>

            {/* Main image (desktop) & swipeable rail (mobile) */}
            <div className="order-1 md:order-2">
              {/* Desktop main stage */}
              <div className="relative hidden aspect-[3/4] w-full overflow-hidden border border-line bg-transparent [background-image:radial-gradient(ellipse_at_50%_45%,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0.02)_45%,transparent_72%)] md:block">
                {image ? (
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    className="group relative block h-full w-full cursor-zoom-in text-start focus-ring"
                    aria-label="Zoom bundle image"
                  >
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      priority
                      quality={92}
                      className="object-contain object-center drop-shadow-[0_20px_36px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:scale-[1.02]"
                      sizes="(max-width:1024px) 90vw, 55vw"
                    />
                    <span className="absolute end-3 top-3 flex h-10 w-10 items-center justify-center border border-line-strong bg-ink-1000/80 text-fg-1 backdrop-blur-sm">
                      <Icon name="expand" size={16} />
                    </span>
                  </button>
                ) : null}

                <div className="absolute start-3 top-3">
                  <Badge tone="solid">Mix &amp; Match Set</Badge>
                </div>

                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between">
                  <span className="border border-line-strong bg-ink-1000/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-fg-2 backdrop-blur-sm">
                    {index + 1} / {bundle.images.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => goToSlide(index - 1)}
                      className="flex h-10 w-10 items-center justify-center border border-line-strong bg-ink-1000/85 text-fg-1 transition-colors hover:bg-ink-800 focus-ring"
                      aria-label="Previous look"
                    >
                      <Icon name="chevron-left" size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => goToSlide(index + 1)}
                      className="flex h-10 w-10 items-center justify-center border border-line-strong bg-ink-1000/85 text-fg-1 transition-colors hover:bg-ink-800 focus-ring"
                      aria-label="Next look"
                    >
                      <Icon name="chevron-right" size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Mobile horizontal snap gallery */}
              <div className="md:hidden">
                <div
                  ref={slidesRef}
                  onScroll={(e) => {
                    const el = e.currentTarget;
                    const next = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
                    if (next !== index && next >= 0 && next < bundle.images.length) {
                      setIndex(next);
                    }
                  }}
                  className="flex snap-x snap-mandatory overflow-x-auto border border-line bg-transparent [background-image:radial-gradient(ellipse_at_50%_45%,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0.02)_45%,transparent_72%)] [scrollbar-width:none]"
                >
                  {bundle.images.map((img, i) => (
                    <button
                      key={img.src}
                      type="button"
                      onClick={() => {
                        setIndex(i);
                        setZoomOpen(true);
                      }}
                      className="relative aspect-[3/4] w-full shrink-0 snap-center"
                      aria-label={`Zoom look ${i + 1}`}
                    >
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        priority={i === 0}
                        quality={90}
                        className="object-contain object-center drop-shadow-[0_18px_30px_rgba(0,0,0,0.55)]"
                        sizes="100vw"
                      />
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {bundle.images.map((img, i) => (
                      <button
                        key={img.src}
                        type="button"
                        onClick={() => goToSlide(i)}
                        className={cn(
                          "h-1.5 transition-all",
                          i === index ? "w-6 bg-fg-1" : "w-1.5 bg-fg-3/50",
                        )}
                        aria-label={`Go to look ${i + 1}`}
                      />
                    ))}
                  </div>
                  <span className="nfr-label text-fg-3">
                    {index + 1} / {bundle.images.length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mix & Match Configurator Column */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[96px]">
            <p className="nfr-label text-fg-2">{bundle.eyebrow}</p>
            <h1 className="font-display mt-2 text-[34px] leading-[0.98] text-fg-1 md:text-[44px]">
              {bundle.name}
            </h1>

            {/* Bundle Price Display */}
            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line pb-5">
              <span className="text-2xl font-semibold text-fg-1">
                {formatPrice(pricing.finalPrice, currency)}
              </span>
              {pricing.hasDiscount ? (
                <>
                  <span className="text-sm text-fg-3 line-through">
                    {formatPrice(pricing.combinedPrice, currency)}
                  </span>
                  <Badge tone="outline">
                    Save {formatPrice(pricing.savings, currency)}
                  </Badge>
                </>
              ) : null}
              <span className="w-full text-xs text-fg-3">
                Includes Top ({formatPrice(topPrice, currency)}) + Bottom ({formatPrice(bottomPrice, currency)})
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-fg-2">{bundle.description}</p>

            {/* STEP 1: TOP SELECTOR */}
            <div
              ref={topSectionRef}
              className="mt-6 border border-line bg-ink-950 p-4 md:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center border border-fg-1 text-[10px] font-bold text-fg-1">
                    1
                  </span>
                  <h2 className="nfr-label text-fg-1">{bundle.top.label}</h2>
                </div>
                <span className="text-xs text-fg-2">
                  {formatPrice(topPrice, currency)}
                </span>
              </div>

              {/* Top Color Swatches */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-[0.14em] text-fg-3">Color</span>
                  <span className="font-medium text-fg-1">{topColor.label}</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  {tops.map((item) => {
                    const info = colorInfoForProduct(item);
                    const active = item.slug === selectedTop?.slug;
                    const anyStock = item.variants.some((v) => v.inStock);
                    return (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => handleSelectTop(item.slug)}
                        disabled={!anyStock}
                        className={cn(
                          "flex items-center gap-2.5 border px-3 py-2 text-xs font-medium transition-colors focus-ring",
                          active
                            ? "border-fg-1 bg-ink-800 text-fg-1"
                            : "border-line bg-ink-1000 text-fg-2 hover:border-line-strong hover:text-fg-1",
                          !anyStock && "cursor-not-allowed opacity-40",
                        )}
                        aria-pressed={active}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-white/40"
                          style={{ backgroundColor: info.hex }}
                        />
                        <span>{info.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Top Sizes */}
              {selectedTop ? (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="uppercase tracking-[0.14em] text-fg-3">Size</span>
                    <span className="font-medium text-fg-1">
                      {topSize || "Select size"}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {selectedTop.variants.map((v) => {
                      const active = v.sizeName === topSize;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          disabled={!v.inStock}
                          onClick={() => {
                            setTopSize(v.sizeName);
                            setErrorMsg(null);
                          }}
                          className={cn(
                            "flex h-11 items-center justify-center border text-xs font-semibold uppercase tracking-[0.12em] transition-colors focus-ring",
                            active
                              ? "border-fg-1 bg-fg-1 text-ink-1000"
                              : "border-line bg-ink-1000 text-fg-1 hover:border-line-strong",
                            !v.inStock && "cursor-not-allowed opacity-35 line-through",
                          )}
                          aria-pressed={active}
                        >
                          {v.sizeName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>

            {/* STEP 2: BOTTOM SELECTOR */}
            <div
              ref={bottomSectionRef}
              className="mt-4 border border-line bg-ink-950 p-4 md:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center border border-fg-1 text-[10px] font-bold text-fg-1">
                    2
                  </span>
                  <h2 className="nfr-label text-fg-1">{bundle.bottom.label}</h2>
                </div>
                <span className="text-xs text-fg-2">
                  {formatPrice(bottomPrice, currency)}
                </span>
              </div>

              {/* Bottom Color Swatches */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-[0.14em] text-fg-3">Color</span>
                  <span className="font-medium text-fg-1">{bottomColor.label}</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  {bottoms.map((item) => {
                    const info = colorInfoForProduct(item);
                    const active = item.slug === selectedBottom?.slug;
                    const anyStock = item.variants.some((v) => v.inStock);
                    return (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => handleSelectBottom(item.slug)}
                        disabled={!anyStock}
                        className={cn(
                          "flex items-center gap-2.5 border px-3 py-2 text-xs font-medium transition-colors focus-ring",
                          active
                            ? "border-fg-1 bg-ink-800 text-fg-1"
                            : "border-line bg-ink-1000 text-fg-2 hover:border-line-strong hover:text-fg-1",
                          !anyStock && "cursor-not-allowed opacity-40",
                        )}
                        aria-pressed={active}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-white/40"
                          style={{ backgroundColor: info.hex }}
                        />
                        <span>{info.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Sizes */}
              {selectedBottom ? (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="uppercase tracking-[0.14em] text-fg-3">Size</span>
                    <span className="font-medium text-fg-1">
                      {bottomSize || "Select size"}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {selectedBottom.variants.map((v) => {
                      const active = v.sizeName === bottomSize;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          disabled={!v.inStock}
                          onClick={() => {
                            setBottomSize(v.sizeName);
                            setErrorMsg(null);
                          }}
                          className={cn(
                            "flex h-11 items-center justify-center border text-xs font-semibold uppercase tracking-[0.12em] transition-colors focus-ring",
                            active
                              ? "border-fg-1 bg-fg-1 text-ink-1000"
                              : "border-line bg-ink-1000 text-fg-1 hover:border-line-strong",
                            !v.inStock && "cursor-not-allowed opacity-35 line-through",
                          )}
                          aria-pressed={active}
                        >
                          {v.sizeName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Selected Set Summary */}
            <div className="mt-4 border border-line-strong bg-ink-900/70 px-4 py-3 text-xs">
              <p className="nfr-label text-fg-3">Your Selected Set</p>
              <div className="mt-2 space-y-1 text-fg-2">
                <div className="flex items-center justify-between gap-2">
                  <span>
                    Top: <strong className="text-fg-1">{topColor.label}</strong>{" "}
                    {topSize ? `(${topSize})` : ""}
                  </span>
                  <span>{formatPrice(topPrice, currency)}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>
                    Pants: <strong className="text-fg-1">{bottomColor.label}</strong>{" "}
                    {bottomSize ? `(${bottomSize})` : ""}
                  </span>
                  <span>{formatPrice(bottomPrice, currency)}</span>
                </div>
              </div>
            </div>

            {errorMsg ? (
              <p role="alert" className="mt-3 text-xs font-medium text-red-400">
                {errorMsg}
              </p>
            ) : null}

            {/* Primary Add Bundle CTA */}
            <div className="mt-5">
              <Button
                type="button"
                onClick={onAddBundle}
                disabled={!canAdd}
                className="w-full justify-center py-4 text-xs tracking-[0.2em]"
              >
                {addedFeedback
                  ? "Bundle Added to Bag ✓"
                  : `Add Bundle to Bag — ${formatPrice(pricing.finalPrice, currency)}`}
              </Button>
              <div className="mt-3 flex items-center justify-between text-[11px] text-fg-3">
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="truck" size={14} />
                  <span>
                    Free shipping over {formatPrice(FREE_SHIPPING_THRESHOLD, currency)}
                  </span>
                </span>
                <Link href="/size-guide" className="underline underline-offset-4 hover:text-fg-1">
                  Size guide
                </Link>
              </div>
            </div>

            {/* Accordions */}
            <div className="mt-8 border-t border-line">
              <Accordion
                items={[
                  {
                    id: "mix-match",
                    title: "Mix & Match Details",
                    content: (
                      <ul className="list-disc space-y-1.5 ps-4 text-sm text-fg-2">
                        {bundle.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    ),
                  },
                  {
                    id: "materials",
                    title: "Materials & Fit",
                    content: (
                      <ul className="list-disc space-y-1.5 ps-4 text-sm text-fg-2">
                        {[...bundle.materials, ...bundle.fit].map((m) => (
                          <li key={m}>{m}</li>
                        ))}
                      </ul>
                    ),
                  },
                  {
                    id: "shipping",
                    title: "Shipping & Returns",
                    content: (
                      <p className="text-sm leading-relaxed text-fg-2">
                        Ships across all 27 Egyptian governorates with Normal and Same-Day
                        delivery where available. Cash on delivery and InstaPay accepted.
                      </p>
                    ),
                  },
                ]}
              />
            </div>

            {/* Cross-link to the other bundle */}
            {otherBundle ? (
              <div className="mt-8 border border-line bg-ink-950 p-4">
                <p className="nfr-label text-fg-3">Also Available</p>
                <div className="mt-2 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-fg-1">{otherBundle.name}</p>
                    <p className="mt-0.5 text-xs text-fg-3">{otherBundle.tagline}</p>
                  </div>
                  <Link
                    href={`/bundles/${otherBundle.slug}`}
                    className="nfr-label shrink-0 text-fg-1 underline underline-offset-4"
                  >
                    View →
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <ProductZoom
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        images={bundle.images}
        index={index}
        onIndexChange={setIndex}
      />
    </div>
  );
}
