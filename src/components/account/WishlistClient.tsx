"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { formatPrice, type Product } from "@/lib/catalog";

type WishItem = {
  product: Product;
  status: "ok" | "sold_out" | "low_stock";
};

export function WishlistClient({ items: initial }: { items: WishItem[] }) {
  const { addItem } = useCart();
  const [items, setItems] = useState(initial);
  const count = items.length;

  const heading = useMemo(() => `Wishlist (${count})`, [count]);

  function remove(id: string) {
    setItems((rows) => rows.filter((r) => r.product.id !== id));
  }

  function moveToBag(item: WishItem) {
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
    remove(item.product.id);
  }

  return (
    <div>
      <p className="sr-only">{heading}</p>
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
            const soldOut = item.status === "sold_out";
            return (
              <article key={item.product.id} className="group">
                <div className="relative aspect-[3/4] overflow-hidden border border-line bg-ink-900">
                  {visual ? (
                    <Image
                      src={visual.src}
                      alt={visual.alt}
                      fill
                      className={soldOut ? "object-cover opacity-55" : "object-cover"}
                      sizes="(max-width:768px) 50vw, 25vw"
                    />
                  ) : null}
                  {item.status === "sold_out" ? (
                    <span className="absolute left-3 top-3">
                      <Badge tone="muted">Sold out</Badge>
                    </span>
                  ) : null}
                  {item.status === "low_stock" ? (
                    <span className="absolute left-3 top-3">
                      <Badge tone="dashed">Low stock</Badge>
                    </span>
                  ) : null}
                  <span className="absolute right-3 top-3 text-fg-1" aria-hidden>
                    <Icon name="heart" size={16} />
                  </span>
                </div>
                <div className="mt-3">
                  <Link
                    href={`/product/${item.product.slug}`}
                    className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-1"
                  >
                    {item.product.name.replace(/^NFR\s+/i, "")}
                  </Link>
                  <p className="mt-1 text-sm text-fg-2">
                    {formatPrice(item.product.price, item.product.currency)}
                  </p>
                </div>
                <div className="mt-4 space-y-2">
                  {soldOut ? (
                    <Button variant="secondary" className="w-full" disabled>
                      Notify me
                    </Button>
                  ) : (
                    <Button className="w-full" onClick={() => moveToBag(item)}>
                      Move to bag
                    </Button>
                  )}
                  <button
                    type="button"
                    className="mx-auto block nfr-label text-fg-3 underline underline-offset-4 hover:text-fg-1"
                    onClick={() => remove(item.product.id)}
                  >
                    Remove
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
