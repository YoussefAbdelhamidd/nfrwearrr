"use client";

import Image from "next/image";
import { useState } from "react";
import { validatePromoCode } from "@/app/actions/shipping";
import type { CartItem } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import {
  money,
  totals,
  type PaymentMethodId,
  type ShippingMethodId,
} from "@/lib/checkout";
import { cn } from "@/lib/cn";

type Props = {
  items: CartItem[];
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  promo: string | null;
  onPromoChange: (code: string | null) => void;
  shippingOverride?: number | null;
  className?: string;
};

export function OrderSummary({
  items,
  shippingMethod,
  paymentMethod,
  promo,
  onPromoChange,
  shippingOverride = null,
  className,
}: Props) {
  const [code, setCode] = useState(promo ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const count = items.reduce((n, i) => n + i.quantity, 0);
  const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
  const currency = items[0]?.currency ?? "EGP";
  const computed = totals({
    subtotal,
    shippingMethod,
    paymentMethod,
    promo,
  });
  const shipping = shippingOverride ?? computed.shipping;
  const { discount, codFee } = computed;
  const total = Math.max(0, subtotal - discount + shipping + codFee);

  return (
    <aside className={cn("min-w-0 border border-line bg-ink-950 p-5 md:p-6", className)}>
      <p className="nfr-label text-fg-1">Order summary ({count})</p>

      <ul className="mt-5 space-y-4">
        {items.map((item) => (
          <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-3">
            <div className="relative h-16 w-14 shrink-0 bg-ink-900">
              <Image src={item.image} alt="" fill className="object-cover" sizes="56px" />
              <span className="absolute -end-1 -top-1 flex size-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-black">
                {item.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-1" data-no-translate>
                {item.name}
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-wider text-fg-3">
                {item.color} / {item.size}
              </p>
            </div>
            <p className="text-sm text-fg-1">
              {money(item.price * item.quantity, item.currency)}
            </p>
          </li>
        ))}
      </ul>

      <form
        className="mt-6 flex"
        onSubmit={(e) => {
          e.preventDefault();
          const next = code.trim().toUpperCase();
          if (!next) {
            onPromoChange(null);
            setError("");
            return;
          }
          setBusy(true);
          void validatePromoCode(next).then((result) => {
            setBusy(false);
            if (!result.ok) {
              setError(result.message);
              return;
            }
            setError("");
            onPromoChange(result.code);
          });
        }}
      >
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Promo code"
          className="min-h-11 flex-1 border border-e-0 border-line-strong bg-ink-1000 px-3 text-sm outline-none focus-visible:shadow-[var(--focus-ring)]"
        />
        <Button type="submit" variant="secondary" className="min-h-11 px-4" loading={busy} disabled={busy}>
          {busy ? "Applying…" : "Apply"}
        </Button>
      </form>
      {error ? <p className="mt-2 nfr-label text-fg-1">{error}</p> : null}
      {promo ? (
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 border border-line-strong px-2 py-1 nfr-label text-fg-1">
            {promo}
            <button
              type="button"
              aria-label="Remove promo"
              onClick={() => {
                onPromoChange(null);
                setCode("");
              }}
            >
              <Icon name="close" size={12} />
            </button>
          </span>
          <span className="text-[12px] text-fg-3">Applied — 10% off</span>
        </div>
      ) : null}

      <dl className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-fg-3">Subtotal</dt>
          <dd>{money(subtotal, currency)}</dd>
        </div>
        {discount > 0 ? (
          <div className="flex justify-between gap-4">
            <dt className="text-fg-3">Discount · {promo}</dt>
            <dd>−{money(discount, currency)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-4">
          <dt className="text-fg-3">Shipping</dt>
          <dd>{shipping === 0 ? "Free" : money(shipping, currency)}</dd>
        </div>
        {codFee > 0 ? (
          <div className="flex justify-between gap-4">
            <dt className="text-fg-3">Cash on delivery fee</dt>
            <dd>{money(codFee, currency)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-4">
          <dt className="text-fg-3">VAT</dt>
          <dd>Included</dd>
        </div>
        <div className="flex items-end justify-between gap-4 border-t border-line pt-4">
          <dt className="nfr-label text-fg-3">Total</dt>
          <dd className="font-display text-[32px] leading-none text-glow">
            {money(total, currency)}
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-[11px] leading-relaxed text-fg-disabled">
        Prices in EGP, VAT included. Duties shown before you pay on international orders.
      </p>
    </aside>
  );
}
