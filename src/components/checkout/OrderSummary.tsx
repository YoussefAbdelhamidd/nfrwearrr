"use client";

import { useState } from "react";
import { validatePromoCode } from "@/app/actions/shipping";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import {
  money,
  totals,
  type EgyptShippingZone,
  type PaymentMethodId,
  type PromoRule,
  type ShippingMethodId,
} from "@/lib/checkout";
import type { CartItem } from "@/components/cart/CartProvider";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n";

export function OrderSummary({
  items,
  shippingMethod,
  paymentMethod,
  promo,
  promoRule,
  onPromoChange,
  shippingOverride,
  zone,
  className,
}: {
  items: CartItem[];
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  promo: string | null;
  promoRule?: PromoRule | null;
  onPromoChange: (code: string | null, rule?: PromoRule | null) => void;
  shippingOverride?: number | null;
  zone?: EgyptShippingZone;
  className?: string;
}) {
  const { lang } = useI18n();
  const isAr = lang === "ar";
  const [code, setCode] = useState(promo ?? "");
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const currency = items[0]?.currency ?? "EGP";
  const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
  const base = totals({ subtotal, shippingMethod, paymentMethod, promo, zone, promoRule });
  const shipping = shippingOverride ?? base.shipping;
  const { discount, codFee } = base;
  const total = Math.max(0, subtotal - discount + shipping + codFee);

  async function apply() {
    setChecking(true);
    setError(null);
    const result = await validatePromoCode(code, lang);
    setChecking(false);
    if (!result.ok) {
      setError(result.message);
      if (promo) onPromoChange(null, null);
      return;
    }
    onPromoChange(result.code, { type: result.type, value: result.value });
  }

  const tierLabel =
    shippingMethod === "same_day"
      ? isAr
        ? "توصيل نفس اليوم"
        : "Same-Day"
      : isAr
        ? "شحن عادي"
        : "Normal";

  return (
    <aside
      className={cn(
        "rounded-lg border border-line bg-ink-950 p-6",
        className,
      )}
    >
      <p className="nfr-label text-fg-1">
        {isAr ? "ملخص الطلب" : "Order summary"}
      </p>

      <ul className="mt-5 space-y-4">
        {items.map((item) => (
          <li
            key={`${item.slug}:${item.color}:${item.size}`}
            className="flex items-center gap-3"
          >
            <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded bg-ink-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt="" className="h-full w-full object-cover" />
              <span className="absolute -end-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-fg-1 text-[10px] font-bold text-ink-1000">
                {item.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p
                className="truncate text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-1"
                data-no-translate
              >
                {item.name}
              </p>
              <p className="text-[11px] uppercase tracking-wider text-fg-3">
                {item.color} / {item.size}
              </p>
            </div>
            <p className="shrink-0 text-sm text-fg-1">
              {money(item.price * item.quantity, item.currency)}
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex gap-2">
        <Input
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError(null);
          }}
          placeholder={isAr ? "كود الخصم" : "Promo code"}
          aria-label="Promo code"
        />
        <Button
          type="button"
          variant="secondary"
          onClick={apply}
          disabled={checking}
        >
          {checking ? "…" : isAr ? "تطبيق" : "Apply"}
        </Button>
      </div>
      {error ? <p className="mt-2 text-[12px] text-fg-2">{error}</p> : null}
      {promo ? (
        <div className="mt-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded border border-fg-1 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-1">
            {promo}
            <button
              type="button"
              aria-label="Remove promo"
              onClick={() => {
                onPromoChange(null, null);
                setCode("");
              }}
            >
              <Icon name="close" size={12} />
            </button>
          </span>
          <span className="text-[12px] text-fg-3">
            {isAr ? "تم التطبيق — خصم 10%" : "Applied — 10% off"}
          </span>
        </div>
      ) : null}

      <dl className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-fg-3">{isAr ? "المجموع الفرعي" : "Subtotal"}</dt>
          <dd>{money(subtotal, currency)}</dd>
        </div>
        {discount > 0 ? (
          <div className="flex justify-between gap-4">
            <dt className="text-fg-3">
              {isAr ? `الخصم · ${promo}` : `Discount · ${promo}`}
            </dt>
            <dd>−{money(discount, currency)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-4">
          <dt className="text-fg-3">
            {isAr ? "الشحن" : "Shipping"} ·{" "}
            <span className="text-fg-2">{tierLabel}</span>
            {zone ? (
              <span className="text-fg-3">
                {" "}
                ({isAr ? zone.name_ar : zone.name})
              </span>
            ) : null}
          </dt>
          <dd>
            {shipping === 0
              ? isAr
                ? "مجاني"
                : "FREE"
              : money(shipping, currency)}
          </dd>
        </div>
        {codFee > 0 ? (
          <div className="flex justify-between gap-4">
            <dt className="text-fg-3">
              {isAr ? "رسوم الدفع عند الاستلام" : "Cash on delivery fee"}
            </dt>
            <dd>{money(codFee, currency)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-4">
          <dt className="text-fg-3">{isAr ? "الضريبة" : "VAT"}</dt>
          <dd>{isAr ? "شامل الضريبة" : "Included"}</dd>
        </div>
        <div className="flex items-end justify-between gap-4 border-t border-line pt-4">
          <dt className="nfr-label text-fg-3">{isAr ? "الإجمالي" : "Total"}</dt>
          <dd className="font-display text-[32px] leading-none text-glow">
            {money(total, currency)}
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-[11px] leading-relaxed text-fg-disabled">
        {isAr
          ? "الأسعار بالجنيه المصري شاملة ضريبة القيمة المضافة. التوصيل لجميع محافظات مصر."
          : "Prices in EGP, VAT included. Shipping across all 27 Egyptian governorates."}
      </p>
    </aside>
  );
}
