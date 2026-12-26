"use client";

import { useI18n } from "@/lib/i18n";
import { PromoCodeCard } from "@/components/popups/PromoCodeCard";

/** Compact member perk: the MEGA10 10% off code, always available in the account. */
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
              ? "كود الخصم الخاص بك. استخدمه عند إتمام الطلب للحصول على خصم 10%."
              : "Your personal promo code. Use it at checkout to get 10% off your order."}
          </p>
        </div>
        <PromoCodeCard compact />
      </div>
    </section>
  );
}
