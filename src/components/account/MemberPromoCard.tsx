"use client";

import { useI18n } from "@/lib/i18n";
import { PromoCodeCard } from "@/components/popups/PromoCodeCard";

/** Compact member perk: the WELCOME10 one-time 10% off code, always available in the account. */
export function MemberPromoCard() {
  const { lang } = useI18n();
  const isAr = lang === "ar";
  return (
    <section
      className="border border-line p-5 lg:col-span-2"
      data-testid="account-member-promo"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,320px)] sm:items-center">
        <div>
          <p className="nfr-label text-fg-2">
            {isAr ? "ميزة الأعضاء · خصم 10%" : "Member perk · 10% off"}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fg-2">
            {isAr
              ? "كود خصم 10% للاستخدام مرة واحدة لحسابك. استخدمه عند إتمام الطلب وأنت مسجّل الدخول."
              : "One-time 10% off code for your account. Use it at checkout while signed in."}
          </p>
        </div>
        <PromoCodeCard compact />
      </div>
    </section>
  );
}
