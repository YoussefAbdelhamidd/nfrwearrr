"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatPrice } from "@/data/products";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { api, type ShippingAddress } from "@/lib/api";
import { readAttribution, track } from "@/lib/analytics";
import { useCart } from "./CartProvider";

const emptyAddress: ShippingAddress = {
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
    itemKey,
  } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<"bag" | "address">("bag");
  const [message, setMessage] = useState<string | null>(null);
  const [tracking, setTracking] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "instapay">("cod");
  const [address, setAddress] = useState<ShippingAddress>(emptyAddress);

  async function checkout() {
    setBusy(true);
    setMessage(null);
    setTracking(null);
    setOrderNumber(null);
    try {
      if (!address.full_name.trim() || !address.phone.trim() || !address.line1.trim()) {
        throw new Error("Please complete name, phone, and address line.");
      }

      await api.csrf();
      const catalog = await api.products();
      for (const item of items) {
        const product = catalog.data.find((p) => p.slug === item.slug) as
          | { variants?: Array<{ id: number; color?: { name?: string }; size?: { name?: string } }> }
          | undefined;
        const variant = product?.variants?.find(
          (v) =>
            (v.color?.name ?? "").toLowerCase() === item.color.toLowerCase() &&
            (v.size?.name ?? "").toLowerCase() === item.size.toLowerCase(),
        );
        if (!variant) {
          throw new Error(`No backend variant for ${item.name} ${item.color}/${item.size}`);
        }
        await api.addToCart(variant.id, item.quantity);
      }

      const quote = await api.quote({
        shipping: {
          ...address,
          country_code: address.country_code || "EG",
        },
      });

      const order = await api.submit(
        {
          quote_id: quote.data.quote_id,
          payment_method: paymentMethod,
          customer: { email: email || undefined },
          attribution: readAttribution(),
        },
        crypto.randomUUID(),
      );

      setTracking(String(order.data.tracking_token ?? ""));
      setOrderNumber(String(order.data.order_number ?? ""));
      const next = order.data.next_action as { type?: string } | undefined;
      setMessage(
        next?.type === "upload_proof"
          ? `Order ${order.data.order_number} placed. Upload InstaPay proof from Track.`
          : `Order ${order.data.order_number} placed (${paymentMethod.toUpperCase()}).`,
      );
      void track("purchase", {
        order_number: order.data.order_number,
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
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, closeCart]);

  useEffect(() => {
    if (!isOpen) {
      setStep("bag");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const fieldClass =
    "mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-gold";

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
          <h2 className="font-display text-2xl tracking-wide text-gold">
            {step === "address" ? "CHECKOUT" : "YOUR BAG"}
          </h2>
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
          {step === "address" ? (
            <div className="space-y-4">
              <button
                type="button"
                className="text-xs uppercase tracking-[0.14em] text-muted hover:text-gold"
                onClick={() => setStep("bag")}
              >
                ← Back to bag
              </button>
              <label className="block text-xs uppercase tracking-wider text-muted">
                Full name
                <input
                  className={fieldClass}
                  value={address.full_name}
                  onChange={(e) => setAddress((a) => ({ ...a, full_name: e.target.value }))}
                />
              </label>
              <label className="block text-xs uppercase tracking-wider text-muted">
                Phone
                <input
                  className={fieldClass}
                  value={address.phone}
                  onChange={(e) => setAddress((a) => ({ ...a, phone: e.target.value }))}
                  placeholder="+20..."
                />
              </label>
              <label className="block text-xs uppercase tracking-wider text-muted">
                Email (optional)
                <input
                  type="email"
                  className={fieldClass}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <label className="block text-xs uppercase tracking-wider text-muted">
                Address line
                <input
                  className={fieldClass}
                  value={address.line1}
                  onChange={(e) => setAddress((a) => ({ ...a, line1: e.target.value }))}
                />
              </label>
              <label className="block text-xs uppercase tracking-wider text-muted">
                Apartment / notes
                <input
                  className={fieldClass}
                  value={address.line2 ?? ""}
                  onChange={(e) => setAddress((a) => ({ ...a, line2: e.target.value }))}
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs uppercase tracking-wider text-muted">
                  City
                  <input
                    className={fieldClass}
                    value={address.city}
                    onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))}
                  />
                </label>
                <label className="block text-xs uppercase tracking-wider text-muted">
                  Area
                  <input
                    className={fieldClass}
                    value={address.area ?? ""}
                    onChange={(e) => setAddress((a) => ({ ...a, area: e.target.value }))}
                  />
                </label>
              </div>
              <label className="block text-xs uppercase tracking-wider text-muted">
                Governorate
                <select
                  className={fieldClass}
                  value={address.governorate}
                  onChange={(e) => setAddress((a) => ({ ...a, governorate: e.target.value }))}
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
                    className={`min-h-11 flex-1 border px-3 text-xs uppercase tracking-[0.14em] ${
                      paymentMethod === method
                        ? "border-gold text-gold"
                        : "border-border text-muted"
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>
          ) : items.length === 0 ? (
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
            {step === "bag" ? (
              <Button variant="filled" className="w-full" onClick={() => setStep("address")}>
                CHECKOUT
              </Button>
            ) : (
              <Button
                variant="filled"
                className="w-full"
                disabled={busy}
                onClick={() => void checkout()}
              >
                {busy ? "PLACING ORDER…" : `PLACE ORDER — ${paymentMethod.toUpperCase()}`}
              </Button>
            )}
            {message ? (
              <p className="mt-3 text-center text-xs text-gold">{message}</p>
            ) : (
              <p className="mt-3 text-center text-xs text-muted">
                Egypt delivery via NFR Command Center. Shipping quoted at checkout.
              </p>
            )}
            {tracking ? (
              <p className="mt-2 text-center text-xs text-muted">
                {orderNumber ? `${orderNumber} · ` : null}
                <Link className="text-gold underline" href={`/track?token=${encodeURIComponent(tracking)}`}>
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
