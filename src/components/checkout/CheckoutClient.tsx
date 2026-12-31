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

type FieldErrors = Partial<Record<"fullName" | "phone" | "line1" | "city", string>>;

function normalizeEgyptPhone(raw: string) {
  let digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+20")) digits = "0" + digits.slice(3);
  else if (digits.startsWith("0020")) digits = "0" + digits.slice(4);
  else if (digits.startsWith("20") && digits.length === 12) digits = "0" + digits.slice(2);
  return digits.replace(/\D/g, "");
}

function validateDetails(draft: CheckoutDraft, isAr: boolean): FieldErrors {
  const errors: FieldErrors = {};
  if (draft.fullName.trim().length < 2) {
    errors.fullName = isAr ? "اكتب اسمك بالكامل." : "Enter your full name.";
  }
  const phone = normalizeEgyptPhone(draft.phone);
  if (!phone) {
    errors.phone = isAr ? "اكتب رقم الموبايل عشان نتواصل معاك." : "Enter your mobile number so we can reach you.";
  } else if (!/^01[0125]\d{8}$/.test(phone)) {
    errors.phone = isAr
      ? "رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01 (مثال: 01012345678)."
      : "Mobile must be 11 digits starting with 01 (e.g. 01012345678).";
  }
  if (!draft.city.trim()) {
    errors.city = isAr ? "اكتب المدينة أو المنطقة." : "Enter your city or district.";
  }
  if (draft.line1.trim().length < 4) {
    errors.line1 = isAr
      ? "اكتب العنوان بالتفصيل (الشارع ورقم العمارة)."
      : "Enter your street address (street name and building number).";
  }
  return errors;
}

function friendlyCheckoutError(message: string, isAr: boolean) {
  const m = message.toLowerCase();
  if (m.includes("cart is empty") || m.includes("bag is empty")) {
    return isAr
      ? "مقدرناش نلاقي منتجات حقيبتك على السيرفر. ارجع للحقيبة وتأكد من المنتجات وحاول تاني."
      : "We couldn't find your bag items on the server. Please go back to your bag, check the items, and try again.";
  }
  if (m.includes("unavailable")) {
    return isAr
      ? "أحد المنتجات في حقيبتك لم يعد متاحاً. احذفه من الحقيبة وحاول تاني."
      : "An item in your bag is no longer available. Remove it from your bag and try again.";
  }
  return message;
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
  const { items, clearCart } = useCart();
  const [draft, setDraft] = useState<CheckoutDraft>(emptyCheckoutDraft);
  const [hydrated, setHydrated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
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
      promoRule:
        draft.promo && draft.promoType && typeof draft.promoValue === "number"
          ? { type: draft.promoType, value: draft.promoValue }
          : null,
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
    draft.promoType,
    draft.promoValue,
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
      promoRule={
        draft.promo && draft.promoType && typeof draft.promoValue === "number"
          ? { type: draft.promoType, value: draft.promoValue }
          : null
      }
      onPromoChange={(promo, rule) =>
        patch({
          promo,
          promoType: promo ? rule?.type ?? null : null,
          promoValue: promo ? rule?.value ?? null : null,
        })
      }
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

  function focusField(field: keyof FieldErrors) {
    const el = document.getElementById(`checkout-${field}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => (el as HTMLElement).focus({ preventScroll: true }), 350);
  }

  async function submitOrder() {
    const errors = validateDetails(draft, isAr);
    setFieldErrors(errors);
    const firstBad = (["fullName", "phone", "city", "line1"] as const).find((f) => errors[f]);
    if (firstBad) {
      setMessage(
        isAr
          ? "في بيانات ناقصة أو غير صحيحة — راجع الخانات المحددة بالأحمر."
          : "Some details are missing or incorrect — check the fields marked in red.",
      );
      focusField(firstBad);
      return;
    }
    if (!agreed) {
      setMessage(
        isAr
          ? "يرجى الموافقة على الشروط والأحكام لإتمام الطلب."
          : "Please agree to the Terms of Service to place your order.",
      );
      return;
    }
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
        phone: normalizeEgyptPhone(draft.phone),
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
      setMessage(friendlyCheckoutError(result.message, isAr));
      window.setTimeout(
        () => document.getElementById("checkout-submit-message")?.scrollIntoView({ behavior: "smooth", block: "center" }),
        50,
      );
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

  const count = items.reduce((n, i) => n + i.quantity, 0);

  return (
    <CheckoutChrome step={1}>
      <div className="mb-6 md:mb-8">
        <h1 className="font-display text-[34px] leading-none text-glow md:text-[44px]">
          {isAr ? "إتمام الطلب" : "Checkout"}
        </h1>
        <p className="mt-3 text-sm text-fg-2">
          {isAr
            ? "املأ بياناتك، اختر طريقة الشحن والدفع، ثم اضغط «تأكيد الطلب». الدفع عند الاستلام متاح."
            : "Fill in your details, choose delivery and payment, then tap “Place order”. Cash on delivery is available."}
        </p>
      </div>

      {/* Mobile: compact order summary at the top so the bag + total are always easy to see */}
      <details className="group mb-6 rounded-lg border border-line bg-ink-950 lg:hidden" open>
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5">
          <span className="nfr-label text-fg-1">
            {isAr ? `ملخص الطلب (${count})` : `Order summary (${count})`}
          </span>
          <span className="font-display text-[24px] leading-none text-glow">{money(total, currency)}</span>
        </summary>
        <div className="border-t border-line">
          <OrderSummary
            items={items}
            shippingMethod={effectiveShippingMethod}
            paymentMethod={draft.paymentMethod}
            promo={draft.promo}
            promoRule={
              draft.promo && draft.promoType && typeof draft.promoValue === "number"
                ? { type: draft.promoType, value: draft.promoValue }
                : null
            }
            onPromoChange={(promo, rule) =>
              patch({
                promo,
                promoType: promo ? rule?.type ?? null : null,
                promoValue: promo ? rule?.value ?? null : null,
              })
            }
            shippingOverride={computedShipping}
            zone={activeZone}
            className="border-0 bg-transparent p-4"
          />
        </div>
      </details>

      <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
        <div className="space-y-6">
          <InfoStep
            draft={draft}
            patch={(p) => {
              patch(p);
              const keys = Object.keys(p) as Array<keyof FieldErrors>;
              if (keys.some((k) => fieldErrors[k])) {
                setFieldErrors((prev) => {
                  const next = { ...prev };
                  for (const k of keys) delete next[k];
                  return next;
                });
              }
            }}
            user={user}
            zones={zones}
            activeZone={activeZone}
            afterDiscount={afterDiscount}
            currency={currency}
            effectiveShippingMethod={effectiveShippingMethod}
            onGovernorateChange={handleGovernorateChange}
            isAr={isAr}
            errors={fieldErrors}
          />

          <PaymentStep draft={draft} patch={patch} isAr={isAr} />

          <section
            className="rounded-xl border border-line bg-ink-950 p-5 md:p-6"
            aria-labelledby="checkout-confirm-title"
          >
            <SectionTitle n={4} isAr={isAr} id="checkout-confirm-title">
              {isAr ? "تأكيد الطلب" : "Confirm your order"}
            </SectionTitle>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-fg-3">{isAr ? "المجموع الفرعي" : "Subtotal"}</dt>
                <dd className="text-fg-1">{money(subtotal, currency)}</dd>
              </div>
              {discount > 0 ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-fg-3">{isAr ? "الخصم" : "Discount"}</dt>
                  <dd className="text-fg-1">−{money(discount, currency)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4">
                <dt className="text-fg-3">
                  {isAr ? "الشحن" : "Shipping"} · {shipLabel} ({isAr ? activeZone.name_ar : activeZone.name})
                </dt>
                <dd className="text-fg-1">
                  {shipPrice === 0 ? (isAr ? "مجاني" : "FREE") : money(shipPrice, currency)}
                </dd>
              </div>
              {codFee > 0 ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-fg-3">{isAr ? "رسوم الدفع عند الاستلام" : "Cash on delivery fee"}</dt>
                  <dd className="text-fg-1">{money(codFee, currency)}</dd>
                </div>
              ) : null}
              <div className="flex items-end justify-between gap-4 border-t border-line pt-3">
                <dt className="nfr-label text-fg-2">{isAr ? "الإجمالي" : "Total"}</dt>
                <dd className="font-display text-[30px] leading-none text-glow">{money(total, currency)}</dd>
              </div>
            </dl>
            <p className="mt-2 text-[12px] text-fg-3">{shipDetail}</p>

            <label className="mt-5 flex items-start gap-3 text-sm text-fg-2">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border text-[12px] font-bold leading-none peer-focus-visible:ring-2 peer-focus-visible:ring-fg-1",
                  agreed ? "border-fg-1 bg-fg-1 text-ink-1000" : "border-line-strong bg-ink-1000 text-transparent",
                )}
              >
                ✓
              </span>
              <span>
                {isAr ? (
                  <>
                    أوافق على{" "}
                    <Link href="/terms" className="underline underline-offset-2">الشروط والأحكام</Link>{" "}
                    و{" "}
                    <Link href="/privacy" className="underline underline-offset-2">سياسة الخصوصية</Link>.
                  </>
                ) : (
                  <>
                    I agree to the{" "}
                    <Link href="/terms" className="underline underline-offset-2">Terms of Service</Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.
                  </>
                )}
              </span>
            </label>

            {message ? (
              <p
                id="checkout-submit-message"
                role="alert"
                className="mt-4 rounded-lg border border-red-400/70 bg-red-500/10 px-3 py-2.5 text-sm text-fg-1"
              >
                {message}
              </p>
            ) : null}

            <Button
              type="button"
              className="mt-5 min-h-14 w-full text-[13px]"
              loading={busy}
              disabled={busy}
              onClick={submitOrder}
              data-testid="place-order"
            >
              {busy
                ? isAr
                  ? "جاري تأكيد الطلب…"
                  : "Placing order…"
                : isAr
                  ? `تأكيد الطلب — ${money(total, currency)}`
                  : `Place order — ${money(total, currency)}`}
            </Button>
            <p className="mt-3 text-center text-[12px] text-fg-3">
              {draft.paymentMethod === "instapay"
                ? isAr
                  ? "بعد تأكيد الطلب هيظهرلك رقم إنستا باي للتحويل."
                  : "After placing the order you'll see the InstaPay number to transfer to."
                : isAr
                  ? "الدفع نقداً للمندوب عند استلام الطلب."
                  : "Pay cash to the courier when your order arrives."}
            </p>
          </section>
        </div>

        <div className="hidden lg:block">{summary}</div>
      </div>

      {/* Mobile sticky total + place order */}
      <div
        className="fixed inset-x-0 z-40 border-t border-line bg-ink-1000/95 px-4 py-3 backdrop-blur transition-[bottom] lg:hidden"
        style={{ bottom: "calc(var(--cookie-banner-h, 0px) + env(safe-area-inset-bottom, 0px))" }}
      >
        <div className="mx-auto flex max-w-[var(--content-max)] items-center gap-3">
          <div className="min-w-0 shrink-0">
            <p className="nfr-label text-fg-3">{isAr ? "الإجمالي" : "Total"}</p>
            <p className="font-display text-[22px] leading-none text-glow">{money(total, currency)}</p>
          </div>
          <Button
            type="button"
            className="min-h-12 flex-1"
            loading={busy}
            disabled={busy}
            onClick={submitOrder}
          >
            {busy ? (isAr ? "جاري التأكيد…" : "Placing…") : isAr ? "تأكيد الطلب" : "Place order"}
          </Button>
        </div>
      </div>
      <div className="h-24 lg:hidden" aria-hidden />
    </CheckoutChrome>
  );
}

function SectionTitle({
  n,
  isAr,
  id,
  children,
}: {
  n: number;
  isAr: boolean;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-fg-1 text-[12px] font-bold text-ink-1000">
        {isAr ? ["", "١", "٢", "٣", "٤"][n] : n}
      </span>
      <h2 id={id} className="text-[15px] font-semibold uppercase tracking-[0.12em] text-fg-1">
        {children}
      </h2>
    </div>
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
  errors,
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
  errors: FieldErrors;
}) {
  const err = (field: keyof FieldErrors) =>
    errors[field] ? (
      <span className="mt-1.5 block text-[12px] font-medium text-red-300" role="alert">
        {errors[field]}
      </span>
    ) : null;

  return (
    <div className="space-y-6">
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

      <section className="rounded-xl border border-line bg-ink-950 p-5 md:p-6">
      <div className="space-y-4">
        <SectionTitle n={1} isAr={isAr}>{isAr ? "بيانات التواصل" : "Contact details"}</SectionTitle>
        <label className="block">
          <span className="nfr-label text-fg-3">{isAr ? "الاسم بالكامل" : "Full name"}</span>
          <Input
            className="mt-2"
            value={draft.fullName}
            onChange={(e) => patch({ fullName: e.target.value })}
            placeholder={isAr ? "أحمد حسن" : "Ahmed Hassan"}
            autoComplete="name"
            id="checkout-fullName"
            name="name"
            invalid={Boolean(errors.fullName)}
            required
          />
          {err("fullName")}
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
            id="checkout-phone"
            name="tel"
            invalid={Boolean(errors.phone)}
            required
          />
          {err("phone")}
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
        <div className="pt-2">
          <SectionTitle n={2} isAr={isAr}>
            {isAr ? "عنوان الشحن (كل محافظات مصر)" : "Delivery address (all Egypt)"}
          </SectionTitle>
        </div>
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
              {zones.filter((z, i) => zones.findIndex((zone) => zone.name === z.name) === i).map((z) => (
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
              id="checkout-city"
              invalid={Boolean(errors.city)}
            />
            {err("city")}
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
            id="checkout-line1"
            invalid={Boolean(errors.line1)}
          />
          {err("line1")}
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

      </section>

      {/* Live Shipping Method Selector */}
      <section className="rounded-xl border border-line bg-ink-950 p-5 md:p-6">
        <div className="flex items-center justify-between gap-2">
          <p className="nfr-label text-fg-1">
            {isAr ? "طريقة الشحن" : "Delivery method"}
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
      </section>
    </div>
  );
}

function PaymentStep({
  draft,
  patch,
  isAr,
}: {
  draft: CheckoutDraft;
  patch: (p: Partial<CheckoutDraft>) => void;
  isAr: boolean;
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
    <section className="rounded-xl border border-line bg-ink-950 p-5 md:p-6">
      <SectionTitle n={3} isAr={isAr}>{isAr ? "طريقة الدفع" : "Payment method"}</SectionTitle>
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

    </section>
  );
}

