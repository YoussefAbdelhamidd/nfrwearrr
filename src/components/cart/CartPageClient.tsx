"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { FREE_SHIPPING_THRESHOLD } from "@/data/navigation";
import { formatPrice } from "@/lib/catalog";
import { money, totals, type PromoRule } from "@/lib/checkout";
import { validatePromoCode } from "@/app/actions/shipping";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/components/cart/CartProvider";
import { ProductCard } from "@/components/shop/ProductCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import type { Product } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/use-hydrated";
import { CartSkeleton } from "@/components/ui/Skeletons";
import {
  pickCartRecommendations,
  toCartRecommendationProducts,
} from "@/lib/cart-recommendations";

export function CartPageClient({ featured, catalog }: { featured: Product[]; catalog?: Product[] }) {
  const { items, subtotal, updateQuantity, removeItem, itemKey, count } = useCart();
  const hydrated = useHydrated();
  const recommended = useMemo(() => {
    const source = catalog && catalog.length > 0 ? catalog : featured;
    return pickCartRecommendations(toCartRecommendationProducts(source), items, 4)
      .map((rec) => source.find((p) => p.slug === rec.slug))
      .filter((p): p is Product => Boolean(p));
  }, [catalog, featured, items]);
  const { lang } = useI18n();
  const isAr = lang === "ar";
  const [promo, setPromo] = useState<string | null>(null);
  const [promoRule, setPromoRule] = useState<PromoRule | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [checkingPromo, setCheckingPromo] = useState(false);
  const [code, setCode] = useState("");

  // Promo codes are validated by the backend (which knows login-only and
  // one-use-per-account codes such as WELCOME10), not by a local list.
  async function applyPromo() {
    if (!code.trim()) {
      setPromoError(isAr ? "أدخل كود الخصم." : "Enter a promo code.");
      return;
    }
    setCheckingPromo(true);
    setPromoError(null);
    const result = await validatePromoCode(code, lang);
    setCheckingPromo(false);
    if (!result.ok) {
      setPromo(null);
      setPromoRule(null);
      setPromoError(result.message);
      return;
    }
    setPromo(result.code);
    setPromoRule({ type: result.type, value: result.value });
  }
  const currency = items[0]?.currency ?? "EGP";
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const unlocked = remaining === 0;
  const { discount, shipping, total } = useMemo(
    () =>
      totals({
        subtotal,
        shippingMethod: "normal",
        paymentMethod: "cod",
        promo,
        promoRule,
      }),
    [promo, promoRule, subtotal],
  );

  // The bag lives in localStorage: show a shimmer skeleton until it is known on the client.
  if (!hydrated) return <CartSkeleton />;

  if (items.length === 0) {
    return (
      <div className="relative overflow-hidden">
        <div className="relative z-10 mx-auto flex min-h-[50vh] max-w-[var(--content-max)] flex-col items-center px-[var(--gutter)] py-20 text-center">
          <Icon name="bag" size={40} className="text-fg-1" />
          <h1 className="font-display nfr-display-m mt-6 text-glow">Your bag is empty</h1>
          <p className="mt-4 text-sm text-fg-3">The drop won&apos;t wait. Start with the essentials.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/shop">Shop the drop →</Button>
            <Button href="/login" variant="secondary">
              View wishlist
            </Button>
          </div>
        </div>

        {featured.length > 0 ? (
          <section className="relative z-10 mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-16">
            <div className="mb-8 flex items-end justify-between border-b border-line pb-4">
              <h2 className="nfr-label text-fg-1">Featured products</h2>
              <Link href="/shop" className="nfr-label text-fg-2 hover:text-fg-1">
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
              {featured.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-10 md:py-12">
      <nav aria-label="Breadcrumb" className="nfr-label text-fg-3">
        <Link href="/" className="hover:text-fg-1">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-fg-2">Bag</span>
      </nav>

      <h1 className="font-display nfr-display-s mt-6 text-glow">Your bag ({count})</h1>

      <p
        className={cn(
          "mt-4 inline-flex items-center gap-2 nfr-label",
          unlocked ? "text-fg-1" : "text-fg-2",
        )}
      >
        <Icon name="truck" size={16} />
        {unlocked
          ? `You've unlocked free shipping (over ${formatPrice(FREE_SHIPPING_THRESHOLD)})`
          : `You're ${formatPrice(remaining, currency)} away from free shipping`}
      </p>
      <div className="mt-3 h-px max-w-md bg-line">
        <div
          className="h-px bg-fg-1 transition-[width]"
          style={{
            width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
          }}
        />
      </div>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:gap-12">
        <ul className="min-w-0 space-y-0 divide-y divide-line border-y border-line">
          {items.map((item) => {
            const key = itemKey(item);
            return (
              <li key={key} className="flex gap-4 py-6 md:gap-6">
                <Link
                  href={`/product/${item.slug}`}
                  className="relative h-28 w-24 shrink-0 bg-white/[0.04] md:h-32 md:w-28"
                >
                  <Image src={item.image} alt={item.name} fill className="object-cover" sizes="112px" />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/product/${item.slug}`}
                        className="text-[13px] font-semibold uppercase tracking-[0.08em] text-fg-1 hover:text-fg-2"
                       data-no-translate>
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs uppercase tracking-wider text-fg-3">
                        Size {item.size}
                        {item.color ? ` · ${item.color}` : ""}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-fg-1">
                      {money(item.price * item.quantity, item.currency)}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <div className="inline-flex items-center border border-line">
                      <button
                        type="button"
                        className="flex h-10 w-10 items-center justify-center focus-ring"
                        aria-label="Decrease"
                        onClick={() => updateQuantity(key, item.quantity - 1)}
                      >
                        <Icon name="minus" size={14} />
                      </button>
                      <span className="w-8 text-center text-sm">{item.quantity}</span>
                      <button
                        type="button"
                        className="flex h-10 w-10 items-center justify-center focus-ring"
                        aria-label="Increase"
                        onClick={() => updateQuantity(key, item.quantity + 1)}
                      >
                        <Icon name="plus" size={14} />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="nfr-label text-fg-3 hover:text-fg-1"
                      onClick={() => removeItem(key)}
                    >
                      Remove
                    </button>
                    <Link href="/login" className="nfr-label text-fg-3 hover:text-fg-1">
                      Move to wishlist
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="h-fit min-w-0 border border-line bg-ink-950 p-5 md:p-6 lg:sticky lg:top-28">
          <form
            className="flex"
            onSubmit={(e) => {
              e.preventDefault();
              void applyPromo();
            }}
          >
            <input
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setPromoError(null);
              }}
              placeholder={isAr ? "كود الخصم" : "Promo code"}
              aria-label="Promo code"
              className="min-h-11 flex-1 border border-e-0 border-line-strong bg-ink-1000 px-3 text-sm outline-none focus-visible:shadow-[var(--focus-ring)]"
            />
            <Button
              type="submit"
              variant="secondary"
              className="min-h-11 px-4"
              disabled={checkingPromo}
            >
              {checkingPromo ? "…" : isAr ? "تطبيق" : "Apply"}
            </Button>
          </form>
          {promoError ? (
            <p className="mt-3 text-[12px] text-fg-2" role="alert" data-testid="cart-promo-error">
              {promoError}
            </p>
          ) : null}
          {promo ? (
            <p className="mt-3 nfr-label text-fg-2" data-testid="cart-promo-applied">
              {isAr ? `تم تطبيق ${promo}` : `${promo} applied`}
              {" — "}
              {promoRule && /fixed|amount/.test(promoRule.type)
                ? `−${money(promoRule.value, currency)}`
                : isAr
                  ? `خصم ${promoRule?.value ?? 10}%`
                  : `${promoRule?.value ?? 10}% off`}
              <button
                type="button"
                className="ms-3 underline underline-offset-4 hover:text-fg-1"
                onClick={() => {
                  setPromo(null);
                  setPromoRule(null);
                  setCode("");
                }}
              >
                {isAr ? "إزالة" : "Remove"}
              </button>
            </p>
          ) : null}

          <dl className="mt-6 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-fg-3">Subtotal</dt>
              <dd>{money(subtotal, currency)}</dd>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between">
                <dt className="text-fg-3">Discount · {promo}</dt>
                <dd>−{money(discount, currency)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-fg-3">Shipping</dt>
              <dd>{shipping === 0 ? "Free" : money(shipping, currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-fg-3">VAT</dt>
              <dd>Included</dd>
            </div>
            <div className="flex items-end justify-between border-t border-line pt-4">
              <dt className="nfr-label text-fg-3">Total</dt>
              <dd className="font-display text-[36px] leading-none text-glow">
                {money(total, currency)}
              </dd>
            </div>
          </dl>

          <Button href="/checkout" className="mt-6 w-full">
            Checkout →
          </Button>
          <p className="mt-3 text-center text-[11px] uppercase tracking-[0.14em] text-fg-3">
            Secure checkout · Cards · Wallets · Cash on delivery
          </p>
        </aside>
      </div>

      {recommended.length > 0 ? (
        <section className="mt-16">
          <div className="mb-8 flex items-end justify-between border-b border-line pb-4">
            <h2 className="nfr-label text-fg-1">You may also like</h2>
            <Link href="/shop" className="nfr-label text-fg-2 hover:text-fg-1">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {recommended.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
