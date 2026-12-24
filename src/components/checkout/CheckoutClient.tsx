"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { placeOrder } from "@/app/actions/checkout";
import type { CheckoutShippingDefaults } from "@/app/actions/addresses";
import { listShippingZones, quoteShipping } from "@/app/actions/shipping";
import { useCart } from "@/components/cart/CartProvider";
import { CheckoutChrome } from "@/components/checkout/CheckoutChrome";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { CheckoutSkeleton } from "@/components/ui/Skeletons";
import { readAttribution, track } from "@/lib/analytics";
import {
  CHECKOUT_STORAGE_KEY,
  COD_FEE,
  DEFAULT_EGYPT_ZONES,
  emptyCheckoutDraft,
  findZoneForGovernorate,
  money,
  normalizeCheckoutDraft,
  totals,
  zoneNormalPrice,
  type CheckoutDraft,
  type EgyptShippingZone,
  type PaymentMethodId,
  type ShippingMethodId,
} from "@/lib/checkout";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n";
import { INSTAPAY_DESTINATION, WHATSAPP_NUMBER } from "@/lib/payments";

type Step = 1 | 2 | 3 | 4;

export type CheckoutUser = {
  name: string | null;
  email: string | null;
  phone: string | null;
};

function loadDraft(
  user: CheckoutUser | null,
  savedAddress: CheckoutShippingDefaults | null,
): CheckoutDraft {
  const base = emptyCheckoutDraft();

  try {
    const raw = sessionStorage.getItem(CHECKOUT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CheckoutDraft> & {
        firstName?: string;
        lastName?: string;
        shippingMethod?: string;
      };
      const merged = normalizeCheckoutDraft(parsed);
      if (user) {
        merged.guest = false;
        if (!merged.email && user.email) merged.email = user.email;
        if (!merged.phone && user.phone) merged.phone = user.phone;
        if (!merged.fullName && user.name) merged.fullName = user.name;
      }
      return applySavedAddress(merged, savedAddress);
    }
  } catch {
    /* fall through */
  }

  if (!user) return applySavedAddress(base, savedAddress);

  return applySavedAddress(
    {
      ...base,
      guest: false,
      email: user.email ?? "",
      phone: user.phone ?? "",
      fullName: user.name ?? "",
    },
    savedAddress,
  );
}

function applySavedAddress(
  draft: CheckoutDraft,
  savedAddress: CheckoutShippingDefaults | null,
): CheckoutDraft {
  if (!savedAddress) return draft;
  return {
    ...draft,
    fullName: draft.fullName || savedAddress.fullName,
    phone: draft.phone || savedAddress.phone,
    line1: draft.line1 || savedAddress.line1,
    line2: draft.line2 || savedAddress.line2,
    city: draft.city || savedAddress.city || "Cairo",
    governorate: draft.governorate || savedAddress.governorate || "Cairo",
    postal: draft.postal || savedAddress.postal,
  };
}

export function CheckoutClient({
  user,
  savedAddress = null,
}: {
  user: CheckoutUser | null;
  savedAddress?: CheckoutShippingDefaults | null;
}) {
  const router = useRouter();
  const { lang } = useI18n();
  const isAr = lang === "ar";
  const { items, clearCart, itemKey, updateQuantity, removeItem } = useCart();
  const [step, setStep] = useState<Step>(1);
  const [draft, setDraft] = useState<CheckoutDraft>(emptyCheckoutDraft);
  const [hydrated, setHydrated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [zones, setZones] = useState<EgyptShippingZone[]>(DEFAULT_EGYPT_ZONES);
  const [quotedFee, setQuotedFee] = useState<number | null>(null);
  const idempotencyKey = useRef<string | null>(null);

  useEffect(() => {
    setDraft(loadDraft(user, savedAddress));
    setHydrated(true);
  }, [user, savedAddress]);

  // Fetch live shipping zones dynamically from backend API
  useEffect(() => {
    let cancelled = false;
    void listShippingZones().then((liveZones) => {
      if (cancelled || liveZones.length === 0) return;
      setZones(liveZones);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    sessionStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(draft));
  }, [draft, hydrated]);

  const activeZone = useMemo(
    () => findZoneForGovernorate(zones, draft.governorate),
    [zones, draft.governorate],
  );

  // Auto-reset to Normal Shipping whenever switching to a governorate where Same-Day is disabled
  useEffect(() => {
    if (!hydrated) return;
    if (draft.shippingMethod === "same_day" && !activeZone.same_day_enabled) {
      setDraft((d) => ({ ...d, shippingMethod: "normal" }));
    }
  }, [activeZone.same_day_enabled, draft.shippingMethod, hydrated]);

  const currency = items[0]?.currency ?? "EGP";
  const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);

  // Live server quote sync for selected governorate + tier
  useEffect(() => {
    if (!hydrated || !draft.governorate.trim()) return;
    const effectiveTier: ShippingMethodId =
      draft.shippingMethod === "same_day" && activeZone.same_day_enabled
        ? "same_day"
        : "normal";

    let cancelled = false;
    void quoteShipping({
      governorate: draft.governorate,
      city: draft.city || undefined,
      area: draft.postal || undefined,
      line1: draft.line1 || undefined,
      shipping_tier: effectiveTier,
      subtotal,
    }).then((result) => {
      if (cancelled) return;
      if (result.ok) {
        setQuotedFee(result.quote.fee);
      } else {
        setQuotedFee(null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [
    activeZone.same_day_enabled,
    draft.city,
    draft.governorate,
    draft.line1,
    draft.postal,
    draft.shippingMethod,
    hydrated,
    subtotal,
  ]);

  const effectiveShippingMethod: ShippingMethodId =
    draft.shippingMethod === "same_day" && activeZone.same_day_enabled
      ? "same_day"
      : "normal";

  const { discount, shipping: computedShipping, codFee, total } = useMemo(() => {
    const base = totals({
      subtotal,
      shippingMethod: effectiveShippingMethod,
      paymentMethod: draft.paymentMethod,
      promo: draft.promo,
      zone: activeZone,
    });
    const shipping = quotedFee ?? base.shipping;
    return {
      ...base,
      shipping,
      total: Math.max(0, subtotal - base.discount + shipping + base.codFee),
    };
  }, [
    activeZone,
    draft.paymentMethod,
    draft.promo,
    effectiveShippingMethod,
    quotedFee,
    subtotal,
  ]);

  function patch(partial: Partial<CheckoutDraft>) {
    setDraft((d) => ({ ...d, ...partial }));
  }

  function handleGovernorateChange(govName: string) {
    const nextZone = findZoneForGovernorate(zones, govName);
    setQuotedFee(null);
    setDraft((d) => ({
      ...d,
      governorate: govName,
      city: d.city === d.governorate ? govName : d.city,
      shippingMethod:
        d.shippingMethod === "same_day" && !nextZone.same_day_enabled
          ? "normal"
          : d.shippingMethod,
    }));
  }

  if (!hydrated) {
    return (
      <CheckoutChrome step={1}>
        <CheckoutSkeleton />
      </CheckoutChrome>
    );
  }

  if (items.length === 0) {
    return (
      <CheckoutChrome step={1}>
        <div className="py-16 text-center">
          <h1 className="font-display text-[40px] text-glow">
            {isAr ? "حقيبتك فارغة" : "Your bag is empty"}
          </h1>
          <Button href="/shop" className="mt-8">
            {isAr ? "تسوق الإصدار" : "Shop the drop"}
          </Button>
        </div>
      </CheckoutChrome>
    );
  }

  const summary = (
    <OrderSummary
      items={items}
      shippingMethod={effectiveShippingMethod}
      paymentMethod={draft.paymentMethod}
      promo={draft.promo}
      onPromoChange={(promo) => patch({ promo })}
      shippingOverride={computedShipping}
      zone={activeZone}
      className="lg:sticky lg:top-8"
    />
  );

  const shipLabel =
    effectiveShippingMethod === "same_day"
      ? isAr
        ? "توصيل سريع في نفس اليوم"
        : "Premium Same-Day Shipping"
      : isAr
        ? "شحن عادي"
        : "Normal Shipping";
  const shipDetail =
    effectiveShippingMethod === "same_day"
      ? activeZone.same_day_eta
      : activeZone.normal_eta;
  const shipPrice = computedShipping;
  const afterDiscount = Math.max(0, subtotal - discount);

  async function submitOrder() {
    setBusy(true);
    setMessage(null);
    if (!idempotencyKey.current) idempotencyKey.current = crypto.randomUUID();

    const result = await placeOrder({
      items: items.map((item) => ({
        variantId: item.variantId,
        quantity: item.quantity,
        name: item.name,
      })),
      shipping: {
        full_name: draft.fullName.trim(),
        phone: draft.phone.trim(),
        line1: draft.line1.trim(),
        line2: draft.line2.trim() || undefined,
        city: draft.city.trim() || draft.governorate,
        governorate: draft.governorate,
        area: draft.postal.trim() || undefined,
        country_code: "EG",
      },
      shippingTier: effectiveShippingMethod,
      email: draft.email.trim() || undefined,
      paymentMethod: draft.paymentMethod,
      idempotencyKey: idempotencyKey.current,
      promoCode: draft.promo,
      attribution: readAttribution(),
    });

    setBusy(false);
    if (!result.ok) {
      setMessage(result.message);
      idempotencyKey.current = null;
      return;
    }

    clearCart();
    sessionStorage.removeItem(CHECKOUT_STORAGE_KEY);
    void track("purchase", {
      order_number: result.orderNumber,
      payment_method: draft.paymentMethod,
      shipping_tier: effectiveShippingMethod,
    });
    const params = new URLSearchParams({
      order: result.orderNumber,
      token: result.trackingToken,
      method: draft.paymentMethod,
    });
    if (result.whatsappUrl) params.set("whatsapp", result.whatsappUrl);
    router.push(`/checkout/success?${params.toString()}`);
  }

  return (
    <CheckoutChrome step={step}>
      <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
        <div className="space-y-8">
          {step > 1 ? (
            <div className="divide-y divide-line rounded-lg border border-line bg-ink-950 text-sm">
              <div className="flex items-start justify-between gap-4 px-4 py-3">
                <div>
                  <span className="nfr-label block text-fg-3">
                    {isAr ? "التواصل" : "Contact"}
                  </span>
                  <span className="text-fg-1">
                    {draft.fullName} · {draft.phone}
                    {draft.email ? ` · ${draft.email}` : ""}
                  </span>
                </div>
                <button
                  type="button"
                  className="nfr-label text-fg-2 hover:text-fg-1"
                  onClick={() => setStep(1)}
                >
                  {isAr ? "تعديل" : "Change"}
                </button>
              </div>
              <div className="flex items-start justify-between gap-4 px-4 py-3">
                <div>
                  <span className="nfr-label block text-fg-3">
                    {isAr ? "الشحن إلى" : "Ship to"}
                  </span>
                  <span className="text-fg-1">
                    {[
                      draft.line1,
                      draft.line2,
                      draft.city,
                      isAr ? activeZone.name_ar : activeZone.name,
                      isAr ? "مصر" : "Egypt",
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </div>
                <button
                  type="button"
                  className="nfr-label text-fg-2 hover:text-fg-1"
                  onClick={() => setStep(1)}
                >
                  {isAr ? "تعديل" : "Change"}
                </button>
              </div>
              {step > 2 ? (
                <div className="flex items-start justify-between gap-4 px-4 py-3">
                  <div>
                    <span className="nfr-label block text-fg-3">
                      {isAr ? "طريقة الشحن" : "Method"}
                    </span>
                    <span className="text-fg-1">
                      {shipLabel} ·{" "}
                      {shipPrice === 0
                        ? isAr
                          ? "مجاني"
                          : "FREE"
                        : money(shipPrice, currency)}{" "}
                      ({shipDetail})
                    </span>
                  </div>
                  <button
                    type="button"
                    className="nfr-label text-fg-2 hover:text-fg-1"
                    onClick={() => setStep(2)}
                  >
                    {isAr ? "تعديل" : "Change"}
                  </button>
                </div>
              ) : null}
              {step > 3 ? (
                <div className="flex items-start justify-between gap-4 px-4 py-3">
                  <div>
                    <span className="nfr-label block text-fg-3">
                      {isAr ? "الدفع" : "Payment"}
                    </span>
                    <span className="text-fg-1">
                      {draft.paymentMethod === "cod"
                        ? isAr
                          ? `الدفع عند الاستلام (+ ${money(COD_FEE, currency)})`
                          : `Cash on delivery (+ ${money(COD_FEE, currency)})`
                        : "InstaPay"}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="nfr-label text-fg-2 hover:text-fg-1"
                    onClick={() => setStep(3)}
                  >
                    {isAr ? "تعديل" : "Change"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          {step === 1 ? (
            <InfoStep
              draft={draft}
              patch={patch}
              user={user}
              zones={zones}
              activeZone={activeZone}
              afterDiscount={afterDiscount}
              currency={currency}
              effectiveShippingMethod={effectiveShippingMethod}
              onGovernorateChange={handleGovernorateChange}
              isAr={isAr}
              message={message}
              onContinue={() => {
                if (!draft.fullName.trim() || !draft.phone.trim() || !draft.line1.trim()) {
                  setMessage(
                    isAr
                      ? "يرجى إدخال الاسم ورقم الموبايل والعنوان للمتابعة."
                      : "Please fill in your name, mobile number, and street address to continue.",
                  );
                  return;
                }
                setMessage(null);
                setStep(2);
              }}
            />
          ) : null}

          {step === 2 ? (
            <ShippingStep
              activeZone={activeZone}
              afterDiscount={afterDiscount}
              currency={currency}
              selectedMethod={effectiveShippingMethod}
              onSelect={(method) => {
                setQuotedFee(null);
                patch({ shippingMethod: method });
              }}
              isAr={isAr}
              onBack={() => setStep(1)}
              onContinue={() => setStep(3)}
            />
          ) : null}

          {step === 3 ? (
            <PaymentStep
              draft={draft}
              patch={patch}
              isAr={isAr}
              onBack={() => setStep(2)}
              onContinue={() => setStep(4)}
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
              isAr={isAr}
              onBack={() => setStep(3)}
              onPlace={submitOrder}
            />
          ) : null}
        </div>

        <div>{summary}</div>
      </div>
    </CheckoutChrome>
  );
}

function ShippingTierSelector({
  activeZone,
  afterDiscount,
  currency,
  selectedMethod,
  onSelect,
  isAr,
}: {
  activeZone: EgyptShippingZone;
  afterDiscount: number;
  currency: string;
  selectedMethod: ShippingMethodId;
  onSelect: (method: ShippingMethodId) => void;
  isAr: boolean;
}) {
  const normalFee = zoneNormalPrice(activeZone, afterDiscount);
  const sameDayFee = activeZone.same_day_fee ?? activeZone.normal_fee;
  const govLabel = isAr ? activeZone.name_ar : activeZone.name;

  return (
    <div className="space-y-3" data-testid="shipping-tier-selector">
      {/* Normal Shipping */}
      <button
        type="button"
        data-shipping-tier="normal"
        onClick={() => onSelect("normal")}
        className={cn(
          "flex w-full items-center justify-between gap-4 rounded-lg border px-4 py-4 text-start transition",
          selectedMethod === "normal"
            ? "border-fg-1 bg-ink-900 shadow-[var(--glow-outline)]"
            : "border-line-strong bg-ink-1000 hover:border-fg-3",
        )}
      >
        <span className="flex items-start gap-3">
          <span
            className={cn(
              "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
              selectedMethod === "normal" ? "border-fg-1" : "border-fg-3",
            )}
          >
            {selectedMethod === "normal" ? (
              <span className="size-2 rounded-full bg-fg-1" />
            ) : null}
          </span>
          <span>
            <span className="block text-sm font-semibold text-fg-1">
              {isAr ? "شحن عادي" : "Normal Shipping"}
            </span>
            <span className="mt-0.5 block text-[12px] text-fg-3">
              {govLabel} · {activeZone.normal_eta}
              {activeZone.free_shipping_threshold && normalFee > 0
                ? isAr
                  ? ` · مجاني للطلبات فوق ${money(activeZone.free_shipping_threshold, currency)}`
                  : ` · Free over ${money(activeZone.free_shipping_threshold, currency)}`
                : ""}
            </span>
          </span>
        </span>
        <span className="nfr-label shrink-0 text-fg-1">
          {normalFee === 0
            ? isAr
              ? "مجاني"
              : "FREE"
            : money(normalFee, currency)}
        </span>
      </button>

      {/* Premium Same-Day Shipping — shown dynamically ONLY when enabled for this governorate */}
      {activeZone.same_day_enabled ? (
        <button
          type="button"
          data-shipping-tier="same_day"
          onClick={() => onSelect("same_day")}
          className={cn(
            "flex w-full items-center justify-between gap-4 rounded-lg border px-4 py-4 text-start transition",
            selectedMethod === "same_day"
              ? "border-fg-1 bg-ink-900 shadow-[var(--glow-outline)]"
              : "border-line-strong bg-ink-1000 hover:border-fg-3",
          )}
        >
          <span className="flex items-start gap-3">
            <span
              className={cn(
                "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                selectedMethod === "same_day" ? "border-fg-1" : "border-fg-3",
              )}
            >
              {selectedMethod === "same_day" ? (
                <span className="size-2 rounded-full bg-fg-1" />
              ) : null}
            </span>
            <span>
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-fg-1">
                  {isAr ? "توصيل سريع في نفس اليوم" : "Premium Same-Day Shipping"}
                </span>
                <span className="rounded-full bg-fg-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-1000">
                  {isAr ? "نفس اليوم" : "SAME-DAY"}
                </span>
              </span>
              <span className="mt-0.5 block text-[12px] text-fg-3">
                {govLabel} · {activeZone.same_day_eta}
              </span>
            </span>
          </span>
          <span className="nfr-label shrink-0 text-fg-1">
            {money(sameDayFee, currency)}
          </span>
        </button>
      ) : (
        <p
          className="rounded-lg border border-line bg-ink-950 px-4 py-2.5 text-[12px] text-fg-3"
          data-testid="same-day-unavailable-note"
        >
          {isAr
            ? `التوصيل في نفس اليوم غير متاح في ${govLabel} حالياً — الشحن العادي متاح.`
            : `Same-day delivery is not available in ${govLabel} yet — Normal Shipping is selected.`}
        </p>
      )}
    </div>
  );
}

function InfoStep({
  draft,
  patch,
  user,
  zones,
  activeZone,
  afterDiscount,
  currency,
  effectiveShippingMethod,
  onGovernorateChange,
  isAr,
  message,
  onContinue,
}: {
  draft: CheckoutDraft;
  patch: (p: Partial<CheckoutDraft>) => void;
  user: CheckoutUser | null;
  zones: EgyptShippingZone[];
  activeZone: EgyptShippingZone;
  afterDiscount: number;
  currency: string;
  effectiveShippingMethod: ShippingMethodId;
  onGovernorateChange: (gov: string) => void;
  isAr: boolean;
  message: string | null;
  onContinue: () => void;
}) {
  return (
    <div>
      {!user ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-ink-950 px-4 py-3 text-sm text-fg-2">
          <span>
            {isAr
              ? "لديك حساب بالفعل؟ سجّل برقم موبايلك لتسريع الطلب."
              : "Already have an account? Sign in with your phone."}
          </span>
          <Link href="/login?next=/checkout" className="nfr-label text-fg-1 underline">
            {isAr ? "تسجيل الدخول" : "Log in"}
          </Link>
        </div>
      ) : null}

      <div className="space-y-4">
        <p className="nfr-label text-fg-1">{isAr ? "بيانات التواصل" : "Contact"}</p>
        <label className="block">
          <span className="nfr-label text-fg-3">{isAr ? "الاسم بالكامل" : "Full name"}</span>
          <Input
            className="mt-2"
            value={draft.fullName}
            onChange={(e) => patch({ fullName: e.target.value })}
            placeholder={isAr ? "أحمد حسن" : "Ahmed Hassan"}
            autoComplete="name"
            required
          />
        </label>
        <label className="block">
          <span className="nfr-label text-fg-3">{isAr ? "رقم الموبايل" : "Mobile"}</span>
          <Input
            className="mt-2"
            value={draft.phone}
            onChange={(e) => patch({ phone: e.target.value })}
            placeholder="010 1234 5678"
            autoComplete="tel"
            inputMode="tel"
            required
          />
        </label>
        {!user ? (
          <label className="block">
            <span className="nfr-label text-fg-3">
              {isAr ? "البريد الإلكتروني (اختياري)" : "Email (optional)"}
            </span>
            <Input
              className="mt-2"
              type="email"
              value={draft.email}
              onChange={(e) => patch({ email: e.target.value })}
              placeholder="ahmed@email.com"
              autoComplete="email"
            />
          </label>
        ) : draft.email ? (
          <p className="text-sm text-fg-3">
            {isAr ? `بريد الإيصال: ${draft.email}` : `Receipt email: ${draft.email}`}
          </p>
        ) : null}
      </div>

      <div className="mt-8 space-y-4">
        <p className="nfr-label text-fg-1">
          {isAr ? "عنوان الشحن (جميع محافظات مصر)" : "Shipping address (All Egypt)"}
        </p>
        <label className="block">
          <span className="nfr-label text-fg-3">{isAr ? "الدولة" : "Country / region"}</span>
          <select
            className="mt-2 min-h-12 w-full rounded-lg border border-line-strong bg-ink-1000 px-4 text-sm text-fg-1"
            value={draft.country}
            onChange={(e) => patch({ country: e.target.value })}
          >
            <option value="Egypt">{isAr ? "مصر — جميع المحافظات (27)" : "Egypt — All 27 Governorates"}</option>
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="nfr-label text-fg-3">{isAr ? "المحافظة" : "Governorate"}</span>
            <select
              data-testid="governorate-select"
              className="mt-2 min-h-12 w-full rounded-lg border border-line-strong bg-ink-1000 px-4 text-sm text-fg-1"
              value={draft.governorate}
              onChange={(e) => onGovernorateChange(e.target.value)}
            >
              {zones.map((z) => (
                <option key={z.code} value={z.name}>
                  {isAr ? `${z.name_ar} — ${z.name}` : `${z.name} — ${z.name_ar}`}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="nfr-label text-fg-3">{isAr ? "المدينة / المنطقة" : "City / District"}</span>
            <Input
              className="mt-2"
              value={draft.city}
              onChange={(e) => patch({ city: e.target.value })}
              placeholder={isAr ? "المعادي، مدينة نصر، سموحة..." : "Maadi, New Cairo, Smouha..."}
            />
          </label>
        </div>
        <label className="block">
          <span className="nfr-label text-fg-3">{isAr ? "العنوان بالتفصيل" : "Street address"}</span>
          <Input
            className="mt-2"
            value={draft.line1}
            onChange={(e) => patch({ line1: e.target.value })}
            placeholder={isAr ? "اسم الشارع، رقم العمارة" : "Street name, building number"}
            autoComplete="street-address"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="nfr-label text-fg-3">
              {isAr ? "الدور / الشقة (اختياري)" : "Apartment, suite (optional)"}
            </span>
            <Input
              className="mt-2"
              value={draft.line2}
              onChange={(e) => patch({ line2: e.target.value })}
            />
          </label>
          <label className="block">
            <span className="nfr-label text-fg-3">
              {isAr ? "علامة مميزة (اختياري)" : "Landmark / postal (optional)"}
            </span>
            <Input
              className="mt-2"
              value={draft.postal}
              onChange={(e) => patch({ postal: e.target.value })}
            />
          </label>
        </div>
      </div>

      {/* Live Shipping Method Selector right below Governorate/Address */}
      <div className="mt-8 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="nfr-label text-fg-1">
            {isAr ? "طريقة الشحن" : "Shipping method"}
          </p>
          <span className="text-[12px] text-fg-3">
            {isAr ? activeZone.name_ar : activeZone.name}
          </span>
        </div>
        <ShippingTierSelector
          activeZone={activeZone}
          afterDiscount={afterDiscount}
          currency={currency}
          selectedMethod={effectiveShippingMethod}
          onSelect={(method) => patch({ shippingMethod: method })}
          isAr={isAr}
        />
      </div>

      {message ? (
        <p className="mt-4 rounded-lg border border-fg-1 px-3 py-2 text-sm text-fg-1">
          {message}
        </p>
      ) : null}

      <Button type="button" className="mt-8 w-full" onClick={onContinue}>
        {isAr ? "المتابعة إلى الشحن" : "Continue to shipping"}
      </Button>
    </div>
  );
}

function ShippingStep({
  activeZone,
  afterDiscount,
  currency,
  selectedMethod,
  onSelect,
  isAr,
  onBack,
  onContinue,
}: {
  activeZone: EgyptShippingZone;
  afterDiscount: number;
  currency: string;
  selectedMethod: ShippingMethodId;
  onSelect: (method: ShippingMethodId) => void;
  isAr: boolean;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <div>
      <p className="nfr-label text-fg-1">
        {isAr ? "اختر طريقة الشحن" : "Confirm shipping method"}
      </p>
      <div className="mt-4">
        <ShippingTierSelector
          activeZone={activeZone}
          afterDiscount={afterDiscount}
          currency={currency}
          selectedMethod={selectedMethod}
          onSelect={onSelect}
          isAr={isAr}
        />
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          className="nfr-label text-fg-2 hover:text-fg-1"
          onClick={onBack}
        >
          {isAr ? "← العودة للبيانات" : "← Return to information"}
        </button>
        <Button type="button" onClick={onContinue}>
          {isAr ? "المتابعة للدفع" : "Continue to payment"}
        </Button>
      </div>
    </div>
  );
}

function PaymentStep({
  draft,
  patch,
  isAr,
  onBack,
  onContinue,
}: {
  draft: CheckoutDraft;
  patch: (p: Partial<CheckoutDraft>) => void;
  isAr: boolean;
  onBack: () => void;
  onContinue: () => void;
}) {
  const methods: { id: PaymentMethodId; title: string; detail: string; badge?: string }[] = [
    {
      id: "cod",
      title: isAr ? "الدفع عند الاستلام" : "Cash on delivery",
      detail: isAr ? "ادفع للمندوب عند استلام الطلب" : "Pay the courier when it arrives",
      badge: `+ ${money(COD_FEE)}`,
    },
    {
      id: "instapay",
      title: "InstaPay",
      detail: isAr
        ? "حوّل الآن ثم أرسل إثبات التحويل على واتساب"
        : "Transfer now, then send proof on WhatsApp",
    },
  ];

  return (
    <div>
      <p className="nfr-label text-fg-1">{isAr ? "طريقة الدفع" : "Payment"}</p>
      <div className="mt-4 space-y-3">
        {methods.map((method) => (
          <div key={method.id}>
            <button
              type="button"
              onClick={() => patch({ paymentMethod: method.id })}
              className={cn(
                "flex w-full items-center justify-between gap-4 rounded-lg border px-4 py-4 text-start",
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

            {draft.paymentMethod === "cod" && method.id === "cod" ? (
              <div className="mt-3 rounded-lg border border-line p-4 text-sm text-fg-2">
                <p className="nfr-label text-fg-1">
                  {isAr ? "كيف يعمل الدفع عند الاستلام" : "How cash on delivery works"}
                </p>
                <ul className="mt-3 list-disc space-y-1 ps-5">
                  <li>
                    {isAr
                      ? `تُضاف رسوم دفع عند الاستلام ${money(COD_FEE)} إلى الإجمالي.`
                      : `COD fee ${money(COD_FEE)} is added to total.`}
                  </li>
                  <li>
                    {isAr
                      ? "قد نتواصل معك هاتفياً للتأكيد قبل الشحن."
                      : "We may confirm by phone before dispatch."}
                  </li>
                </ul>
              </div>
            ) : null}

            {draft.paymentMethod === "instapay" && method.id === "instapay" ? (
              <div className="mt-3 rounded-lg border border-line p-4 text-sm text-fg-2">
                <p className="nfr-label text-fg-1">
                  {isAr ? "كيف يعمل إنستا باي" : "How InstaPay works"}
                </p>
                <ol className="mt-3 list-decimal space-y-2 ps-5">
                  <li>
                    {isAr ? "أكمل الطلب ثم حوّل الإجمالي إلى " : "Place the order, then transfer the total to "}
                    <span className="text-fg-1">{INSTAPAY_DESTINATION}</span>.
                  </li>
                  <li>
                    {isAr ? "أرسل صورة التحويل على واتساب" : "Send the transfer screenshot on WhatsApp"}
                    {WHATSAPP_NUMBER ? ` (${WHATSAPP_NUMBER})` : ""}
                    {isAr ? " مع رقم طلبك." : " with your order number."}
                  </li>
                </ol>
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          className="nfr-label text-fg-2 hover:text-fg-1"
          onClick={onBack}
        >
          {isAr ? "← العودة للشحن" : "← Return to shipping"}
        </button>
        <div className="flex flex-wrap gap-3">
          <Button type="button" onClick={onContinue}>
            {isAr ? "مراجعة الطلب" : "Review order"}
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
  isAr,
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
  isAr: boolean;
  onBack: () => void;
  onPlace: () => void;
}) {
  return (
    <div>
      <p className="nfr-label text-fg-1">{isAr ? "المنتجات" : "Items"}</p>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {items.map((item) => {
          const key = itemKey(item);
          return (
            <li key={key} className="flex gap-4 py-5">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded bg-ink-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-1"
                  data-no-translate
                >
                  {item.name}
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-fg-3">
                  {item.color} / {item.size}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center rounded border border-line">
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
                    {isAr ? "حذف" : "Remove"}
                  </button>
                </div>
              </div>
              <p className="text-sm text-fg-1">
                {money(item.price * item.quantity, item.currency)}
              </p>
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
          {isAr ? (
            <>
              أوافق على{" "}
              <Link href="/terms" className="underline underline-offset-2">
                الشروط والأحكام
              </Link>{" "}
              و{" "}
              <Link href="/privacy" className="underline underline-offset-2">
                سياسة الخصوصية
              </Link>
              .
            </>
          ) : (
            <>
              I agree to the{" "}
              <Link href="/terms" className="underline underline-offset-2">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline underline-offset-2">
                Privacy Policy
              </Link>
              .
            </>
          )}
        </span>
      </label>

      {message ? (
        <p className="mt-4 rounded-lg border border-fg-1 px-3 py-2 text-sm text-fg-1">
          {message}
        </p>
      ) : null}

      <Button
        type="button"
        className="mt-6 w-full"
        loading={busy}
        disabled={busy || !agreed}
        onClick={onPlace}
      >
        {busy
          ? isAr
            ? "جاري تأكيد الطلب…"
            : "Placing order…"
          : paymentMethod === "instapay"
            ? isAr
              ? `تأكيد الطلب — ${totalLabel} (InstaPay)`
              : `Place order — ${totalLabel} (InstaPay)`
            : isAr
              ? `تأكيد الطلب — ${totalLabel}`
              : `Place order — ${totalLabel}`}
      </Button>

      <div className="mt-6">
        <button
          type="button"
          className="nfr-label text-fg-2 hover:text-fg-1"
          onClick={onBack}
        >
          {isAr ? "← العودة للدفع" : "← Return to payment"}
        </button>
      </div>
    </div>
  );
}
