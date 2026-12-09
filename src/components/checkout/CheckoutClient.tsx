"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { placeOrder } from "@/app/actions/checkout";
import { quoteShipping } from "@/app/actions/shipping";
import { useCart } from "@/components/cart/CartProvider";
import { CheckoutChrome } from "@/components/checkout/CheckoutChrome";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { readAttribution, track } from "@/lib/analytics";
import {
  CHECKOUT_STORAGE_KEY,
  COD_FEE,
  emptyCheckoutDraft,
  GOVERNORATES,
  money,
  SHIPPING_METHODS,
  totals,
  type CheckoutDraft,
  type PaymentMethodId,
} from "@/lib/checkout";
import { cn } from "@/lib/cn";

type Step = 1 | 2 | 3 | 4;

function loadDraft(): CheckoutDraft {
  try {
    const raw = sessionStorage.getItem(CHECKOUT_STORAGE_KEY);
    if (!raw) return emptyCheckoutDraft();
    return { ...emptyCheckoutDraft(), ...(JSON.parse(raw) as CheckoutDraft) };
  } catch {
    return emptyCheckoutDraft();
  }
}

export function CheckoutClient() {
  const router = useRouter();
  const { items, clearCart, itemKey, updateQuantity, removeItem } = useCart();
  const [step, setStep] = useState<Step>(1);
  const [draft, setDraft] = useState<CheckoutDraft>(emptyCheckoutDraft);
  const [hydrated, setHydrated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [payError, setPayError] = useState(false);
  const [zoneFee, setZoneFee] = useState<number | null>(null);
  const idempotencyKey = useRef<string | null>(null);

  useEffect(() => {
    setDraft(loadDraft());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    sessionStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(draft));
  }, [draft, hydrated]);

  useEffect(() => {
    if (!hydrated || !draft.governorate.trim()) return;
    let cancelled = false;
    void quoteShipping({
      governorate: draft.governorate,
      area: draft.postal || undefined,
    }).then((result) => {
      if (cancelled || !result.ok) return;
      setZoneFee(result.quote.fee);
    });
    return () => {
      cancelled = true;
    };
  }, [draft.governorate, draft.postal, hydrated]);

  const currency = items[0]?.currency ?? "EGP";
  const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
  const { total } = useMemo(() => {
    const base = totals({
      subtotal,
      shippingMethod: draft.shippingMethod,
      paymentMethod: draft.paymentMethod,
      promo: draft.promo,
    });
    const shipping = zoneFee ?? base.shipping;
    return {
      ...base,
      shipping,
      total: Math.max(0, subtotal - base.discount + shipping + base.codFee),
    };
  }, [draft.paymentMethod, draft.promo, draft.shippingMethod, subtotal, zoneFee]);

  function patch(partial: Partial<CheckoutDraft>) {
    setDraft((d) => ({ ...d, ...partial }));
  }

  if (!hydrated) {
    return (
      <CheckoutChrome step={1}>
        <p className="text-sm text-fg-3">Loading checkout…</p>
      </CheckoutChrome>
    );
  }

  if (items.length === 0) {
    return (
      <CheckoutChrome step={1}>
        <div className="py-16 text-center">
          <h1 className="font-display text-[40px] text-glow">Your bag is empty</h1>
          <Button href="/shop" className="mt-8">
            Shop the drop
          </Button>
        </div>
      </CheckoutChrome>
    );
  }

  const summary = (
    <OrderSummary
      items={items}
      shippingMethod={draft.shippingMethod}
      paymentMethod={draft.paymentMethod}
      promo={draft.promo}
      onPromoChange={(promo) => patch({ promo })}
      shippingOverride={zoneFee}
      className="lg:sticky lg:top-8"
    />
  );

  const shipLabel =
    SHIPPING_METHODS.find((m) => m.id === draft.shippingMethod)?.label ?? "Standard";
  const shipDetail =
    SHIPPING_METHODS.find((m) => m.id === draft.shippingMethod)?.detail ?? "";
  const shipPrice =
    zoneFee ??
    totals({
      subtotal,
      shippingMethod: draft.shippingMethod,
      paymentMethod: draft.paymentMethod,
      promo: draft.promo,
    }).shipping;

  async function submitOrder() {
    setBusy(true);
    setMessage(null);
    setPayError(false);
    if (!idempotencyKey.current) idempotencyKey.current = crypto.randomUUID();

    // Card path is provider-agnostic UI only until Kashier is wired.
    if (draft.paymentMethod === "card") {
      setBusy(false);
      setPayError(true);
      setStep(3);
      router.replace("/checkout/failed");
      return;
    }

    const result = await placeOrder({
      items: items.map((item) => ({
        variantId: item.variantId,
        quantity: item.quantity,
        name: item.name,
      })),
      shipping: {
        full_name: `${draft.firstName} ${draft.lastName}`.trim(),
        phone: draft.phone,
        line1: draft.line1,
        line2: draft.line2,
        city: draft.city,
        governorate: draft.governorate,
        area: draft.postal,
        country_code: "EG",
      },
      email: draft.email,
      paymentMethod: draft.paymentMethod === "cod" ? "cod" : "instapay",
      idempotencyKey: idempotencyKey.current,
      promoCode: draft.promo,
      attribution: readAttribution(),
    });

    setBusy(false);
    if (!result.ok) {
      setMessage(result.message);
      setPayError(true);
      router.push("/checkout/failed");
      return;
    }

    clearCart();
    sessionStorage.removeItem(CHECKOUT_STORAGE_KEY);
    void track("purchase", {
      order_number: result.orderNumber,
      payment_method: draft.paymentMethod,
    });
    const params = new URLSearchParams({
      order: result.orderNumber,
      token: result.trackingToken,
      email: draft.email,
      city: draft.city,
      method: draft.paymentMethod,
    });
    router.push(`/checkout/success?${params.toString()}`);
  }

  return (
    <CheckoutChrome step={step}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-12">
        <div className="min-w-0">
          {payError && step === 3 ? (
            <div className="mb-6 border border-fg-1 bg-white px-4 py-4 text-black shadow-[var(--glow-btn)]">
              <p className="nfr-label">Payment failed</p>
              <p className="mt-2 text-sm">
                {message ||
                  "Your card was declined by the issuer. You haven’t been charged — your bag and details are saved."}
              </p>
            </div>
          ) : null}

          {step > 1 ? (
            <div className="mb-8 divide-y divide-line border border-line">
              <SummaryRow
                label="Contact"
                value={draft.email || "—"}
                onChange={() => setStep(1)}
              />
              {step > 1 ? (
                <SummaryRow
                  label="Ship to"
                  value={`${draft.line1}${draft.line2 ? `, ${draft.line2}` : ""}, ${draft.city}, ${draft.governorate}${draft.postal ? ` ${draft.postal}` : ""}, EG`}
                  onChange={() => setStep(1)}
                />
              ) : null}
              {step > 2 ? (
                <SummaryRow
                  label="Method"
                  value={`${shipLabel} · ${shipDetail} · ${shipPrice === 0 ? "Free" : money(shipPrice, currency)}`}
                  onChange={() => setStep(2)}
                />
              ) : null}
              {step > 3 ? (
                <SummaryRow
                  label="Payment"
                  value={
                    draft.paymentMethod === "cod"
                      ? `Cash on delivery · +${money(COD_FEE, currency)}`
                      : draft.paymentMethod === "wallet"
                        ? "Mobile wallet"
                        : "Credit / debit card"
                  }
                  onChange={() => setStep(3)}
                />
              ) : null}
            </div>
          ) : null}

          {step === 1 ? (
            <InformationStep
              draft={draft}
              patch={patch}
              onContinue={() => {
                if (!draft.email || !draft.firstName || !draft.lastName || !draft.line1 || !draft.phone) {
                  setMessage("Complete contact and shipping address to continue.");
                  return;
                }
                setMessage(null);
                setStep(2);
              }}
              message={message}
            />
          ) : null}

          {step === 2 ? (
            <ShippingStep
              draft={draft}
              patch={patch}
              currency={currency}
              onBack={() => setStep(1)}
              onContinue={() => setStep(3)}
            />
          ) : null}

          {step === 3 ? (
            <PaymentStep
              draft={draft}
              patch={patch}
              payError={payError}
              onBack={() => setStep(2)}
              onContinue={() => {
                setPayError(false);
                setMessage(null);
                setStep(4);
              }}
              onCodInstead={() => {
                patch({ paymentMethod: "cod" });
                setPayError(false);
              }}
            />
          ) : null}

          {step === 4 ? (
            <ReviewStep
              items={items}
              itemKey={itemKey}
              updateQuantity={updateQuantity}
              removeItem={removeItem}
              agreed={agreed}
              setAgreed={setAgreed}
              busy={busy}
              totalLabel={money(total, currency)}
              paymentMethod={draft.paymentMethod}
              message={message}
              onBack={() => setStep(3)}
              onPlace={() => void submitOrder()}
            />
          ) : null}
        </div>
        {summary}
      </div>
    </CheckoutChrome>
  );
}

function SummaryRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: () => void;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 px-4 py-3 text-sm">
      <div>
        <p className="nfr-label text-fg-3">{label}</p>
        <p className="mt-1 text-fg-1">{value}</p>
      </div>
      <button type="button" className="nfr-label text-fg-2 hover:text-fg-1" onClick={onChange}>
        Change
      </button>
    </div>
  );
}

function InformationStep({
  draft,
  patch,
  onContinue,
  message,
}: {
  draft: CheckoutDraft;
  patch: (p: Partial<CheckoutDraft>) => void;
  onContinue: () => void;
  message: string | null;
}) {
  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-3">
        {["Mobile wallet", "Apple Pay*", "Google Pay*"].map((label) => (
          <button
            key={label}
            type="button"
            disabled
            className="min-h-12 border border-line-strong nfr-label text-fg-disabled"
            title="Coming soon"
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
        {(
          [
            [true, "Check out as guest"],
            [false, "Log in"],
          ] as const
        ).map(([guest, label]) => (
          <button
            key={label}
            type="button"
            onClick={() => {
              if (!guest) {
                window.location.href = "/login?next=/checkout";
                return;
              }
              patch({ guest });
            }}
            className={cn(
              "min-h-14 border px-4 text-left nfr-label",
              draft.guest === guest
                ? "border-fg-1 shadow-[var(--glow-outline)]"
                : "border-line-strong text-fg-2",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-8 space-y-4">
        <p className="nfr-label text-fg-1">Contact</p>
        <label className="block">
          <span className="nfr-label text-fg-3">Email</span>
          <Input
            className="mt-2"
            type="email"
            value={draft.email}
            onChange={(e) => patch({ email: e.target.value })}
            placeholder="ahmed@email.com"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-fg-2">
          <input
            type="checkbox"
            checked={draft.marketing}
            onChange={(e) => patch({ marketing: e.target.checked })}
            className="size-4 appearance-none border border-line-strong checked:bg-fg-1"
          />
          Email me drops and restocks
        </label>
      </div>

      <div className="mt-8 space-y-4">
        <p className="nfr-label text-fg-1">Shipping address</p>
        <label className="block">
          <span className="nfr-label text-fg-3">Country / region</span>
          <select
            className="mt-2 min-h-12 w-full border border-line-strong bg-ink-1000 px-4 text-sm"
            value={draft.country}
            onChange={(e) => patch({ country: e.target.value })}
          >
            <option>Egypt</option>
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="nfr-label text-fg-3">First name</span>
            <Input
              className="mt-2"
              value={draft.firstName}
              onChange={(e) => patch({ firstName: e.target.value })}
            />
          </label>
          <label className="block">
            <span className="nfr-label text-fg-3">Last name</span>
            <Input
              className="mt-2"
              value={draft.lastName}
              onChange={(e) => patch({ lastName: e.target.value })}
            />
          </label>
        </div>
        <label className="block">
          <span className="nfr-label text-fg-3">Address</span>
          <Input
            className="mt-2"
            value={draft.line1}
            onChange={(e) => patch({ line1: e.target.value })}
          />
        </label>
        <label className="block">
          <span className="nfr-label text-fg-3">Apartment, suite (optional)</span>
          <Input
            className="mt-2"
            value={draft.line2}
            onChange={(e) => patch({ line2: e.target.value })}
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="nfr-label text-fg-3">City</span>
            <Input
              className="mt-2"
              value={draft.city}
              onChange={(e) => patch({ city: e.target.value })}
            />
          </label>
          <label className="block">
            <span className="nfr-label text-fg-3">Governorate</span>
            <select
              className="mt-2 min-h-12 w-full border border-line-strong bg-ink-1000 px-4 text-sm"
              value={draft.governorate}
              onChange={(e) => patch({ governorate: e.target.value })}
            >
              {GOVERNORATES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="nfr-label text-fg-3">Postal code</span>
            <Input
              className="mt-2"
              value={draft.postal}
              onChange={(e) => patch({ postal: e.target.value })}
            />
          </label>
        </div>
        <label className="block">
          <span className="nfr-label text-fg-3">Mobile</span>
          <Input
            className="mt-2"
            value={draft.phone}
            onChange={(e) => patch({ phone: e.target.value })}
            placeholder="+20 1X XXXX XXXX"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-fg-2">
          <input
            type="checkbox"
            checked={draft.saveInfo}
            onChange={(e) => patch({ saveInfo: e.target.checked })}
            className="size-4 appearance-none border border-line-strong checked:bg-fg-1"
          />
          Save this information for next time
        </label>
      </div>

      {message ? (
        <p className="mt-4 border border-fg-1 px-3 py-2 text-sm text-fg-1">{message}</p>
      ) : null}

      <Button type="button" className="mt-8 w-full" onClick={onContinue}>
        Continue to shipping
      </Button>
    </div>
  );
}

function ShippingStep({
  draft,
  patch,
  currency,
  onBack,
  onContinue,
}: {
  draft: CheckoutDraft;
  patch: (p: Partial<CheckoutDraft>) => void;
  currency: string;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <div>
      <p className="nfr-label text-fg-1">Shipping method</p>
      <div className="mt-4 space-y-3">
        {SHIPPING_METHODS.map((method) => (
          <button
            key={method.id}
            type="button"
            onClick={() => patch({ shippingMethod: method.id })}
            className={cn(
              "flex w-full items-center justify-between gap-4 border px-4 py-4 text-left",
              draft.shippingMethod === method.id
                ? "border-fg-1 shadow-[var(--glow-outline)]"
                : "border-line-strong",
            )}
          >
            <span>
              <span className="block text-sm font-semibold text-fg-1">{method.label}</span>
              <span className="mt-1 block text-[12px] text-fg-3">{method.detail}</span>
            </span>
            <span className="nfr-label text-fg-1">
              {method.price === 0 ? "Free" : money(method.price, currency)}
            </span>
          </button>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <button type="button" className="nfr-label text-fg-2 hover:text-fg-1" onClick={onBack}>
          ← Return to information
        </button>
        <Button type="button" onClick={onContinue}>
          Continue to payment
        </Button>
      </div>
    </div>
  );
}

function PaymentStep({
  draft,
  patch,
  payError,
  onBack,
  onContinue,
  onCodInstead,
}: {
  draft: CheckoutDraft;
  patch: (p: Partial<CheckoutDraft>) => void;
  payError: boolean;
  onBack: () => void;
  onContinue: () => void;
  onCodInstead: () => void;
}) {
  const methods: { id: PaymentMethodId; title: string; detail: string; badge?: string }[] = [
    {
      id: "card",
      title: "Credit / debit card",
      detail: "Visa · Mastercard · Meeza",
    },
    {
      id: "wallet",
      title: "Mobile wallet",
      detail: "Redirects to the provider’s wallet screen",
    },
    {
      id: "cod",
      title: "Cash on delivery",
      detail: "Pay the courier when it arrives",
      badge: `+ ${money(COD_FEE)}`,
    },
  ];

  return (
    <div>
      <p className="nfr-label text-fg-1">Payment</p>
      <div className="mt-4 space-y-3">
        {methods.map((method) => (
          <div key={method.id}>
            <button
              type="button"
              onClick={() => patch({ paymentMethod: method.id })}
              className={cn(
                "flex w-full items-center justify-between gap-4 border px-4 py-4 text-left",
                draft.paymentMethod === method.id
                  ? "border-fg-1 shadow-[var(--glow-outline)]"
                  : "border-line-strong",
              )}
            >
              <span>
                <span className="block text-sm font-semibold text-fg-1">{method.title}</span>
                <span className="mt-1 block text-[12px] text-fg-3">{method.detail}</span>
              </span>
              {method.badge ? (
                <span className="nfr-label text-fg-1">{method.badge}</span>
              ) : null}
            </button>

            {draft.paymentMethod === "card" && method.id === "card" ? (
              <div className="mt-3 space-y-3 border border-dashed border-line-strong p-4">
                <p className="nfr-label text-fg-3">
                  Hosted card form · provider iframe slot
                </p>
                {payError ? (
                  <p className="border border-fg-1 bg-white px-3 py-2 text-sm text-black">
                    Error — Your card was declined. Try another card or method.
                  </p>
                ) : null}
                <Input placeholder="Card number" disabled className="opacity-70" />
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="MM / YY" disabled className="opacity-70" />
                  <Input placeholder="CVC" disabled className="opacity-70" />
                </div>
                <Input
                  placeholder="Name on card"
                  value={draft.cardName}
                  onChange={(e) => patch({ cardName: e.target.value })}
                />
                <p className="text-[11px] text-fg-disabled">
                  Rendered by the payment provider so card data never touches NFR. Designed
                  with Kashier in mind.
                </p>
              </div>
            ) : null}

            {draft.paymentMethod === "cod" && method.id === "cod" ? (
              <div className="mt-3 border border-line p-4 text-sm text-fg-2">
                <p className="nfr-label text-fg-1">How cash on delivery works</p>
                <ul className="mt-3 list-disc space-y-1 pl-5">
                  <li>COD fee {money(COD_FEE)} (placeholder) is added to total.</li>
                  <li>Exact change is appreciated.</li>
                  <li>Phone confirmation required before dispatch.</li>
                  <li>Available in Cairo, Giza, and Alexandria; orders up to EGP 8,000.</li>
                  <li>Repeated refusals can disable COD.</li>
                </ul>
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="mt-8">
        <p className="nfr-label text-fg-1">Billing address</p>
        <div className="mt-3 space-y-2">
          <label className="flex items-center gap-3 text-sm text-fg-2">
            <input
              type="radio"
              checked={draft.billingSame}
              onChange={() => patch({ billingSame: true })}
            />
            Same as shipping address
          </label>
          <label className="flex items-center gap-3 text-sm text-fg-2">
            <input
              type="radio"
              checked={!draft.billingSame}
              onChange={() => patch({ billingSame: false })}
            />
            Use a different billing address
          </label>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <button type="button" className="nfr-label text-fg-2 hover:text-fg-1" onClick={onBack}>
          ← Return to shipping
        </button>
        <div className="flex flex-wrap gap-3">
          {payError ? (
            <Button type="button" variant="secondary" onClick={onCodInstead}>
              Pay on delivery instead
            </Button>
          ) : null}
          <Button type="button" onClick={onContinue}>
            {payError ? "Try again" : "Review order"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function ReviewStep({
  items,
  itemKey,
  updateQuantity,
  removeItem,
  agreed,
  setAgreed,
  busy,
  totalLabel,
  paymentMethod,
  message,
  onBack,
  onPlace,
}: {
  items: ReturnType<typeof useCart>["items"];
  itemKey: ReturnType<typeof useCart>["itemKey"];
  updateQuantity: ReturnType<typeof useCart>["updateQuantity"];
  removeItem: ReturnType<typeof useCart>["removeItem"];
  agreed: boolean;
  setAgreed: (v: boolean) => void;
  busy: boolean;
  totalLabel: string;
  paymentMethod: PaymentMethodId;
  message: string | null;
  onBack: () => void;
  onPlace: () => void;
}) {
  return (
    <div>
      <p className="nfr-label text-fg-1">Items</p>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {items.map((item) => {
          const key = itemKey(item);
          return (
            <li key={key} className="flex gap-4 py-5">
              <div className="relative h-20 w-16 shrink-0 bg-ink-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-1">
                  {item.name}
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-fg-3">
                  {item.color} / {item.size}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center border border-line">
                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center"
                      onClick={() => updateQuantity(key, item.quantity - 1)}
                    >
                      <Icon name="minus" size={14} />
                    </button>
                    <span className="w-7 text-center text-sm">{item.quantity}</span>
                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center"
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
                </div>
              </div>
              <p className="text-sm text-fg-1">{money(item.price * item.quantity, item.currency)}</p>
            </li>
          );
        })}
      </ul>

      <label className="mt-8 flex items-start gap-3 text-sm text-fg-2">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-1 size-4 appearance-none border border-line-strong checked:bg-fg-1"
        />
        <span>
          I agree to the{" "}
          <Link href="/terms" className="underline underline-offset-2">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      {message ? (
        <p className="mt-4 border border-fg-1 px-3 py-2 text-sm text-fg-1">{message}</p>
      ) : null}

      <Button
        type="button"
        className="mt-6 w-full"
        loading={busy}
        disabled={busy || !agreed}
        onClick={onPlace}
      >
        {paymentMethod === "cod"
          ? `Place order — pay on delivery · ${totalLabel}`
          : `Place order — ${totalLabel}`}
      </Button>
      <p className="mt-3 text-[12px] text-fg-3">
        You won’t be charged until you place your order.
      </p>
      <button type="button" className="mt-6 nfr-label text-fg-2 hover:text-fg-1" onClick={onBack}>
        ← Return to payment
      </button>
    </div>
  );
}
