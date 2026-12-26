"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FREE_SHIPPING_THRESHOLD } from "@/data/navigation";
import { formatPrice } from "@/lib/catalog";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { placeOrder, type CheckoutAddress } from "@/app/actions/checkout";
import { readAttribution, track } from "@/lib/analytics";
import { useCart } from "./CartProvider";
import { getCartRecommendationCatalog } from "@/app/actions/catalog";
import {
  pickCartRecommendations,
  type CartRecommendationProduct,
} from "@/lib/cart-recommendations";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/cn";

const emptyAddress: CheckoutAddress = {
  full_name: "",
  phone: "",
  line1: "",
  line2: "",
  city: "Cairo",
  governorate: "Cairo",
  area: "",
  country_code: "EG",
};

const governorates = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Dakahlia",
  "Sharqia",
  "Qalyubia",
  "Asyut",
  "Sohag",
  "Luxor",
  "Aswan",
];

export function CartDrawer() {
  const {
    isOpen,
    closeCart,
    items,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
    itemKey,
  } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);
  const idempotencyKey = useRef<string | null>(null);
  const attemptSignature = useRef<string>("");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<"bag" | "address">("bag");
  const [message, setMessage] = useState<string | null>(null);
  const [tracking, setTracking] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "instapay">("cod");
  const [address, setAddress] = useState<CheckoutAddress>(emptyAddress);

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const currency = items[0]?.currency ?? "EGP";
  const { t } = useI18n();
  const [catalog, setCatalog] = useState<CartRecommendationProduct[]>([]);

  // "Pairs well with" comes from the live NFR catalog, never from hardcoded demo items.
  useEffect(() => {
    if (!isOpen || catalog.length > 0) return;
    let cancelled = false;
    getCartRecommendationCatalog()
      .then((list) => {
        if (!cancelled) setCatalog(list);
      })
      .catch(() => {
        /* recommendations are optional; keep the bag usable */
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, catalog.length]);

  const recommendations = pickCartRecommendations(catalog, items, 3);

  async function checkout() {
    setBusy(true);
    setMessage(null);
    setTracking(null);
    setOrderNumber(null);
    const signature = items.map((item) => `${item.variantId}:${item.quantity}`).join("|");
    if (attemptSignature.current !== signature || !idempotencyKey.current) {
      attemptSignature.current = signature;
      idempotencyKey.current = crypto.randomUUID();
    }
    try {
      const result = await placeOrder({
        items: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
          name: item.name,
        })),
        shipping: address,
        email,
        paymentMethod,
        idempotencyKey: idempotencyKey.current,
        attribution: readAttribution(),
      });
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      setTracking(result.trackingToken);
      setOrderNumber(result.orderNumber);
      setMessage(result.message);
      setWhatsappUrl(result.whatsappUrl ?? null);
      clearCart();
      idempotencyKey.current = null;
      attemptSignature.current = "";
      void track("purchase", {
        order_number: result.orderNumber,
        payment_method: paymentMethod,
      });
      setStep("bag");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Checkout failed");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setStep("bag");
        closeCart();
      }
    };
    window.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, closeCart]);

  function dismiss() {
    setStep("bag");
    closeCart();
  }

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[var(--z-drawer)]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/70"
        aria-label="Close bag"
        onClick={dismiss}
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="absolute end-0 top-0 flex h-full w-full max-w-md flex-col border-s border-line bg-ink-950 outline-none"
      >
        <div className="flex h-[72px] items-center justify-between border-b border-line px-5">
          <h2 className="nfr-label text-fg-1">
            {step === "address" ? "Checkout" : `Your bag (${items.length})`}
          </h2>
          <button
            type="button"
            onClick={dismiss}
            className="flex h-11 w-11 items-center justify-center text-fg-1 focus-ring"
            aria-label="Close"
          >
            <Icon name="close" />
          </button>
        </div>

        {step === "bag" && items.length > 0 ? (
          <div className="border-b border-line px-5 py-4">
            <p className="nfr-label text-fg-2">
              {remaining > 0
                ? `You're ${formatPrice(remaining, currency)} away from free shipping`
                : "You've unlocked free shipping"}
            </p>
            <div className="mt-3 h-px w-full bg-line-strong">
              <div
                className="h-px bg-fg-1 shadow-[var(--glow-sm)] transition-[width] duration-[var(--dur-base)]"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : null}

        <div className="flex-1 overflow-y-auto px-5 py-6">
          {step === "address" ? (
            <div className="space-y-4">
              <button
                type="button"
                className="nfr-label text-fg-3 hover:text-fg-1"
                onClick={() => setStep("bag")}
              >
                ← Back to bag
              </button>
              <p className="text-sm text-fg-3">
                Guests only need a name and phone — address is for delivery.
              </p>
              {(
                [
                  ["full_name", "Full name *", address.full_name],
                  ["phone", "Phone *", address.phone],
                  ["line1", "Address line *", address.line1],
                  ["line2", "Apartment / notes", address.line2 ?? ""],
                  ["city", "City *", address.city],
                  ["area", "Area", address.area ?? ""],
                ] as const
              ).map(([key, label, value]) => (
                <label key={key} className="block">
                  <span className="nfr-label text-fg-3">{label}</span>
                  <Input
                    className="mt-2"
                    value={value}
                    placeholder={key === "phone" ? "+20..." : undefined}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, [key]: e.target.value }))
                    }
                  />
                </label>
              ))}
              <label className="block">
                <span className="nfr-label text-fg-3">Email (optional)</span>
                <Input
                  type="email"
                  className="mt-2"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <label className="block">
                <span className="nfr-label text-fg-3">Governorate</span>
                <select
                  className="mt-2 min-h-12 w-full border border-line-strong bg-ink-1000 px-4 text-sm text-fg-1 focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
                  value={address.governorate}
                  onChange={(e) =>
                    setAddress((a) => ({ ...a, governorate: e.target.value }))
                  }
                >
                  {governorates.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex gap-2 pt-2">
                {(["cod", "instapay"] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={cn(
                      "min-h-11 flex-1 border px-3 nfr-label",
                      paymentMethod === method
                        ? "border-fg-1 text-fg-1 shadow-[var(--glow-outline)]"
                        : "border-line text-fg-3",
                    )}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <p className="font-display text-[32px] text-glow">Empty</p>
              <p className="text-sm text-fg-3">Your bag is empty.</p>
              {message ? <p className="text-sm text-fg-1">{message}</p> : null}
              {whatsappUrl ? (
                <a
                  className="nfr-label text-fg-1 underline underline-offset-4"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Send InstaPay proof on WhatsApp
                </a>
              ) : null}
              {tracking ? (
                <Link
                  className="nfr-label text-fg-1 underline underline-offset-4"
                  href={`/track?token=${encodeURIComponent(tracking)}`}
                >
                  {orderNumber ? `${orderNumber} · ` : null}Track order
                </Link>
              ) : null}
              <Button href="/shop" onClick={closeCart} className="mt-2">
                Continue shopping
              </Button>
            </div>
          ) : (
            <>
              <ul className="space-y-6">
                {items.map((item) => {
                  const key = itemKey(item);
                  return (
                    <li key={key} className="flex gap-4 border-b border-line pb-6">
                      <div className="relative h-24 w-20 shrink-0 bg-white/[0.04]">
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
                          onClick={dismiss}
                          className="text-[13px] font-semibold uppercase tracking-[0.08em] text-fg-1 hover:text-fg-2"
                         data-no-translate>
                          {item.name}
                        </Link>
                        <p className="mt-1 text-xs uppercase tracking-wider text-fg-3">
                          {item.color} / {item.size}
                        </p>
                        <p className="mt-1 text-sm text-fg-1">
                          {formatPrice(item.price, item.currency)}
                        </p>
                        <div className="mt-3 flex items-center gap-3">
                          <div className="flex items-center border border-line">
                            <button
                              type="button"
                              className="flex h-9 w-9 items-center justify-center text-fg-1 focus-ring"
                              aria-label="Decrease quantity"
                              onClick={() => updateQuantity(key, item.quantity - 1)}
                            >
                              <Icon name="minus" size={16} />
                            </button>
                            <span className="w-8 text-center text-sm">{item.quantity}</span>
                            <button
                              type="button"
                              className="flex h-9 w-9 items-center justify-center text-fg-1 focus-ring"
                              aria-label="Increase quantity"
                              onClick={() => updateQuantity(key, item.quantity + 1)}
                            >
                              <Icon name="plus" size={16} />
                            </button>
                          </div>
                          <button
                            type="button"
                            className="nfr-label text-fg-3 hover:text-fg-1"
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

              {recommendations.length > 0 ? (
                <div className="mt-8 border-t border-line pt-6">
                  <p className="nfr-label text-fg-3">Pairs well with</p>
                  <ul className="mt-4 space-y-4">
                    {recommendations.map((product) => (
                      <li key={product.id} className="flex gap-4">
                        <Link
                          href={`/product/${product.slug}`}
                          onClick={dismiss}
                          className="relative h-20 w-16 shrink-0 bg-white/[0.04]"
                          aria-label={product.name}
                        >
                          {product.image ? (
                            <Image
                              src={product.image}
                              alt={product.name}
                              fill
                              className="object-contain p-1"
                              sizes="64px"
                            />
                          ) : null}
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/product/${product.slug}`}
                            onClick={dismiss}
                            className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-1 hover:text-fg-2"
                          >
                            {t(product.name)}
                          </Link>
                          <p className="mt-1 text-sm text-fg-2">
                            {formatPrice(product.price, product.currency)}
                          </p>
                          <Button
                            href={`/product/${product.slug}`}
                            variant="secondary"
                            className="mt-3 min-h-10 px-4 text-[11px]"
                            onClick={dismiss}
                          >
                            View
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </>
          )}
        </div>

        {items.length > 0 ? (
          <div className="border-t border-line px-5 py-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="nfr-label text-fg-3">Subtotal</span>
              <span className="text-sm font-semibold text-fg-1">
                {formatPrice(subtotal, currency)}
              </span>
            </div>
            <p className="mb-5 text-[12px] text-fg-3">
              Shipping, COD fee and taxes calculated at checkout.
            </p>
            {step === "bag" ? (
              <div className="space-y-3">
                <Button
                  href="/checkout"
                  variant="primary"
                  className="w-full"
                  onClick={dismiss}
                >
                  Checkout →
                </Button>
                <Button href="/cart" variant="secondary" className="w-full" onClick={dismiss}>
                  View bag
                </Button>
              </div>
            ) : (
              <Button
                variant="primary"
                className="w-full"
                loading={busy}
                disabled={busy}
                onClick={() => void checkout()}
              >
                {busy
                  ? "Placing order…"
                  : `Place order — ${paymentMethod.toUpperCase()}`}
              </Button>
            )}
            {message ? (
              <p className="mt-3 text-center text-xs text-fg-1">{message}</p>
            ) : null}
            {tracking ? (
              <p className="mt-2 text-center text-xs text-fg-3">
                {orderNumber ? `${orderNumber} · ` : null}
                <Link
                  className="text-fg-1 underline"
                  href={`/track?token=${encodeURIComponent(tracking)}`}
                >
                  Track order
                </Link>
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
