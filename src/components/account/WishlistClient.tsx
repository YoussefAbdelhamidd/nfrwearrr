"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { removeFromWishlist, type WishlistEntry } from "@/app/actions/wishlist";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { CUTOUT_BACKDROP_CLASS, CUTOUT_IMAGE_CLASS, getProductCardVisual } from "@/lib/product-thumbnails";

export function WishlistClient({ items: initial }: { items: WishlistEntry[] }) {
  const { addItem } = useCart();
  const [items, setItems] = useState(initial);
  const [message, setMessage] = useState<string | null>(null);
  const count = items.length;
  const heading = useMemo(() => `Wishlist (${count})`, [count]);

  async function remove(entry: WishlistEntry) {
    const result = await removeFromWishlist({
      wishlistId: entry.id,
      productId: entry.productId,
    });
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setItems((rows) => rows.filter((r) => r.id !== entry.id));
  }

  function moveToBag(item: WishlistEntry) {
    const variant = item.product.variants.find((v) => v.inStock) ?? item.product.variants[0];
    if (!variant || item.status === "sold_out") return;
    const visual = item.product.cardImage ?? item.product.images[0];
    addItem({
      productId: item.product.id,
      slug: item.product.slug,
      variantId: variant.id,
      name: item.product.name,
      price: variant.price || item.product.price,
      currency: item.product.currency,
      quantity: 1,
      image: visual?.src ?? "",
      size: variant.sizeName,
      color: variant.colorName,
    });
    void remove(item);
  }

  return (
    <div>
      <p className="sr-only">{heading}</p>
      {message ? <p className="mb-4 text-sm text-fg-1">{message}</p> : null}
      {count === 0 ? (
        <div className="border border-line p-10 text-center">
          <p className="text-sm text-fg-2">Nothing saved yet.</p>
          <Button href="/shop" className="mt-6">
            Shop the drop
          </Button>
        </div>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const visual = item.product.cardImage ?? item.product.images[0];
            const cardVisual = getProductCardVisual(item.product);
            const soldOut = item.status === "sold_out";
            return (
              <article key={item.id} className="group">
                <div className={cn("relative aspect-[3/4] overflow-hidden border border-line", cardVisual?.cutout ? CUTOUT_BACKDROP_CLASS : "bg-white/[0.02]")}>
                  {cardVisual ? (
                    <Image
                      src={cardVisual.src}
                      alt={cardVisual.alt}
                      fill
                      className={cn(cardVisual.cutout ? CUTOUT_IMAGE_CLASS : "object-cover", soldOut && "opacity-55")}
                      sizes="(max-width:768px) 50vw, 25vw"
                    />
                  ) : null}
                  {item.status === "sold_out" ? (
                    <span className="absolute start-3 top-3">
                      <Badge tone="muted">Sold out</Badge>
                    </span>
                  ) : null}
                  {item.status === "low_stock" ? (
                    <span className="absolute start-3 top-3">
                      <Badge tone="outline">Low stock</Badge>
                    </span>
                  ) : null}
                </div>
                <div className="mt-4">
                  <Link
                    href={`/product/${item.product.slug}`}
                    className="text-sm font-semibold uppercase tracking-[0.06em] text-fg-1"
                   data-no-translate>
                    {item.product.name}
                  </Link>
                  <p className="mt-1 text-sm text-fg-2">
                    {formatPrice(item.product.price, item.product.currency)}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button
                      type="button"
                      className="min-h-10 px-4 text-[11px]"
                      disabled={soldOut}
                      onClick={() => moveToBag(item)}
                    >
                      Move to bag
                    </Button>
                    <button
                      type="button"
                      className="nfr-label text-fg-3 underline underline-offset-4"
                      onClick={() => void remove(item)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
