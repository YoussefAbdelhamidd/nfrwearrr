"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { formatPrice } from "@/data/products";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { useCart } from "./CartProvider";

export function CartDrawer() {
  const {
    isOpen,
    closeCart,
    items,
    subtotal,
    updateQuantity,
    removeItem,
    itemKey,
  } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <button
        type="button"
        className="absolute inset-0 bg-black/70"
        aria-label="Close bag"
        onClick={closeCart}
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-border bg-surface outline-none"
      >
        <div className="flex h-[72px] items-center justify-between border-b border-border px-6">
          <h2 className="font-display text-2xl tracking-wide text-gold">YOUR BAG</h2>
          <button
            type="button"
            onClick={closeCart}
            className="flex h-11 w-11 items-center justify-center text-gold"
            aria-label="Close"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <p className="text-muted">Your bag is empty.</p>
              <Button href="/shop" onClick={closeCart}>
                CONTINUE SHOPPING
              </Button>
            </div>
          ) : (
            <ul className="space-y-6">
              {items.map((item) => {
                const key = itemKey(item);
                return (
                  <li key={key} className="flex gap-4 border-b border-border pb-6">
                    <div className="relative h-24 w-20 shrink-0 bg-surface-raised">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="font-display text-lg text-foreground hover:text-gold-light"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs uppercase tracking-wider text-muted">
                        {item.color} / {item.size}
                      </p>
                      <p className="mt-1 text-sm text-gold">
                        {formatPrice(item.price, item.currency)}
                      </p>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="flex items-center border border-border">
                          <button
                            type="button"
                            className="flex h-9 w-9 items-center justify-center text-gold"
                            aria-label="Decrease quantity"
                            onClick={() => updateQuantity(key, item.quantity - 1)}
                          >
                            <Icon name="minus" size={16} />
                          </button>
                          <span className="w-8 text-center text-sm">{item.quantity}</span>
                          <button
                            type="button"
                            className="flex h-9 w-9 items-center justify-center text-gold"
                            aria-label="Increase quantity"
                            onClick={() => updateQuantity(key, item.quantity + 1)}
                          >
                            <Icon name="plus" size={16} />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="text-xs uppercase tracking-wider text-muted hover:text-error"
                          onClick={() => removeItem(key)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 ? (
          <div className="border-t border-border px-6 py-6">
            <div className="mb-4 flex items-center justify-between text-sm">
              <span className="uppercase tracking-wider text-muted">Subtotal</span>
              <span className="text-gold">{formatPrice(subtotal)}</span>
            </div>
            <Button variant="filled" className="w-full" disabled>
              CHECKOUT — COMING SOON
            </Button>
            <p className="mt-3 text-center text-xs text-muted">
              Checkout connects when payment is configured.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
