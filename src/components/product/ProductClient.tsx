"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { assets } from "@/data/assets";
import { findVariant, formatPrice, type Product } from "@/lib/catalog";
import { useCart } from "@/components/cart/CartProvider";
import { ProductViewer3D } from "@/components/product/ProductViewer3D";
import { Button } from "@/components/ui/Button";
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
  const { addItem } = useCart();
  const [index, setIndex] = useState(0);
  const [size, setSize] = useState(product.sizes[0] ?? "");
  const [color, setColor] = useState(product.colors[0]);
  const [qty, setQty] = useState(1);
  const [lightbox, setLightbox] = useState(false);
  const [mode, setMode] = useState<"2d" | "3d">(product.glbSrc ? "2d" : "2d");

  const image = product.images[index] ?? product.images[0];
  const show3d = mode === "3d" && Boolean(product.glbSrc);
  const variant = color ? findVariant(product, color.label, size) : product.variants.find((item) => item.sizeName === size) ?? product.variants[0] ?? null;
  const unitPrice = variant?.price ?? product.price;
  const currency = variant?.currency ?? product.currency;

  return (
    <>
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[1.25fr_1fr]">
        <div className="relative border-b border-border lg:border-b-0 lg:border-r">
          {product.glbSrc ? (
            <div className="absolute left-4 top-4 z-10 flex border border-border bg-background/80">
              <button
                type="button"
                className={cn(
                  "px-3 py-2 text-[10px] uppercase tracking-[0.16em]",
                  mode === "2d" ? "text-gold" : "text-muted",
                )}
                onClick={() => setMode("2d")}
              >
                2D
              </button>
              <button
                type="button"
                className={cn(
                  "px-3 py-2 text-[10px] uppercase tracking-[0.16em]",
                  mode === "3d" ? "text-gold" : "text-muted",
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
          <div className="relative aspect-[4/5] bg-background lg:aspect-auto lg:min-h-[560px]">
            {show3d && product.glbSrc ? (
              <ProductViewer3D
                glbSrc={product.glbSrc}
                posterSrc={image.src}
                alt={product.name}
                className="h-full w-full"
              />
            ) : (
              <>
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority
              className={
                image.src.includes("product-temple") || image.src.includes("hero-temple")
                  ? "object-cover object-center"
                  : "object-contain p-6 md:p-10"
              }
              sizes="(max-width:1024px) 100vw, 56vw"
            />
            <button
              type="button"
              className="absolute right-4 top-4 hidden h-11 w-11 items-center justify-center border border-border bg-background/70 text-gold lg:flex"
              aria-label="Expand image"
              onClick={() => setLightbox(true)}
            >
              <Icon name="expand" size={18} />
            </button>
            <button
              type="button"
              className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-border bg-background/70 text-gold lg:flex"
              aria-label="Previous image"
              onClick={() =>
                setIndex((i) => (i === 0 ? product.images.length - 1 : i - 1))
              }
            >
              <Icon name="arrow-left" size={18} />
            </button>
            <button
              type="button"
              className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-border bg-background/70 text-gold lg:flex"
              aria-label="Next image"
              onClick={() => setIndex((i) => (i + 1) % product.images.length)}
            >
              <Icon name="arrow-right" size={18} />
            </button>
              </>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto px-4 py-4 lg:px-6">
            {product.images.map((img, i) => (
              <button
                key={img.src + i}
                type="button"
                onClick={() => setIndex(i)}
                className={cn(
                  "relative h-20 w-16 shrink-0 border bg-surface-raised",
                  i === index ? "border-gold-light" : "border-border",
                )}
                aria-label={`View image ${i + 1}`}
              >
                <Image src={img.src} alt="" fill className="object-cover" sizes="64px" />
              </button>
            ))}
          </div>
          <div className="flex justify-center gap-2 pb-4 lg:hidden">
            {product.images.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to image ${i + 1}`}
                onClick={() => setIndex(i)}
                className={cn(
                  "h-2 w-2 rounded-full",
                  i === index ? "bg-gold" : "border border-gold",
                )}
              />
            ))}
          </div>
        </div>

        <div className="px-5 py-8 lg:px-12 lg:py-12">
          <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
            {product.eyebrow}
          </p>
          <h1 className="mt-3 font-display text-[34px] leading-tight text-gold md:text-[44px]">
            {product.name}
          </h1>
          <p className="mt-3 text-lg text-gold-light">
            {formatPrice(unitPrice, currency)}
          </p>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-muted md:text-[15px]">
            {product.description}
          </p>
          <div className="mt-6 h-px w-full bg-border" />

          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-[0.18em] text-gold">SIZE</p>
              <button
                type="button"
                className="text-[11px] uppercase tracking-[0.14em] text-muted underline-offset-4 hover:text-gold hover:underline"
              >
                Size guide
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={cn(
                    "min-h-11 border text-sm uppercase tracking-wider",
                    size === s
                      ? "border-2 border-gold-light text-gold-light"
                      : "border-border text-muted hover:border-gold",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-gold">
              COLOR
            </p>
            <div className="flex gap-3">
              {product.colors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={c.label}
                  onClick={() => setColor(c)}
                  className={cn(
                    "h-11 w-11 rounded-full border-2",
                    color?.id === c.id ? "border-gold-light" : "border-border",
                  )}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <div className="mt-6">
            <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-gold">
              QUANTITY
            </p>
            <div className="inline-flex items-center border border-border">
              <button
                type="button"
                className="flex h-12 w-12 items-center justify-center text-gold"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Icon name="minus" size={16} />
              </button>
              <span className="w-10 text-center">{qty}</span>
              <button
                type="button"
                className="flex h-12 w-12 items-center justify-center text-gold"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(10, q + 1))}
              >
                <Icon name="plus" size={16} />
              </button>
            </div>
          </div>

          <div className="mt-8 flex gap-3">
            <Button
              variant="filled"
              className="flex-1"
              disabled={!variant}
              onClick={() => {
                if (!variant) return;
                addItem({
                  productId: product.id,
                  slug: product.slug,
                  name: product.name,
                  price: unitPrice,
                  currency,
                  image: product.images[0].src,
                  size,
                  color: color?.label ?? variant.colorName,
                  quantity: qty,
                  variantId: variant.id,
                });
                void track("add_to_cart", {
                  slug: product.slug,
                  size,
                  color: color.label,
                  quantity: qty,
                });
              }}
            >
              ADD TO CART — {formatPrice(unitPrice * qty, currency)}
            </Button>
            <button
              type="button"
              className="flex h-12 w-12 items-center justify-center border border-border text-gold"
              aria-label="Save for later (wishlist unavailable)"
              title="Wishlist coming when account backend is connected"
            >
              <Icon name="heart" />
            </button>
          </div>

          <div className="mt-8 grid gap-4 border border-border p-4 sm:grid-cols-2">
            <div className="flex gap-3">
              <Icon name="truck" className="text-gold" />
              <div>
                <p className="text-xs uppercase tracking-wider text-gold">Shipping</p>
                <p className="mt-1 text-sm text-muted">
                  Shipping details pending verification.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Icon name="layers" className="text-gold" />
              <div>
                <p className="text-xs uppercase tracking-wider text-gold">Details</p>
                <p className="mt-1 text-sm text-muted">
                  Specs shown as placeholders until confirmed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="relative border-y border-border">
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 opacity-40 lg:block">
          <Image
            src={assets.product.leftRelief.src}
            alt=""
            fill
            className="object-cover object-left"
            sizes="96px"
          />
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-24 opacity-40 lg:block">
          <Image
            src={assets.product.rightRelief.src}
            alt=""
            fill
            className="object-cover object-right"
            sizes="96px"
          />
        </div>
        <div className="relative mx-auto grid max-w-[1100px] gap-8 px-5 py-12 md:grid-cols-3 lg:px-16">
          <InfoBlock title="PRODUCT DETAILS" items={product.details} />
          <InfoBlock title="MATERIALS" items={product.materials} />
          <InfoBlock title="FIT" items={product.fit} />
        </div>
      </section>

      {related.length > 0 ? (
        <section className="mx-auto max-w-[1440px] px-5 py-12 lg:px-16">
          <h2 className="mb-8 font-display text-[32px] text-gold">RELATED PRODUCTS</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/product/${item.slug}`}
                className="group border border-border bg-surface hover:border-gold"
              >
                <div className="relative aspect-[4/5] bg-surface-raised">
                  <Image
                    src={item.images[0].src}
                    alt={item.images[0].alt}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    sizes="25vw"
                  />
                </div>
                <div className="p-3">
                  <p className="font-display text-sm text-foreground">{item.name}</p>
                  <p className="mt-1 text-xs text-muted">
                    {formatPrice(item.price, item.currency)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {lightbox ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-6">
          <button
            type="button"
            className="absolute inset-0"
            aria-label="Close lightbox"
            onClick={() => setLightbox(false)}
          />
          <div className="relative z-10 h-[80vh] w-full max-w-3xl">
            <Image src={image.src} alt={image.alt} fill className="object-contain" sizes="80vw" />
          </div>
          <button
            type="button"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center text-gold"
            aria-label="Close"
            onClick={() => setLightbox(false)}
          >
            <Icon name="close" />
          </button>
        </div>
      ) : null}
    </>
  );
}

function InfoBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-[12px] uppercase tracking-[0.18em] text-gold">{title}</h3>
      <ul className="mt-4 space-y-2 text-sm text-muted">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
