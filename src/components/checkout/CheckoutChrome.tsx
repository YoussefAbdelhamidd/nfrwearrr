"use client";

import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";
import { Icon } from "@/components/ui/Icon";
import { useI18n } from "@/lib/i18n";

export function CheckoutChrome({
  children,
}: {
  step?: 1 | 2 | 3 | 4;
  children: React.ReactNode;
}) {
  const { lang } = useI18n();
  const isAr = lang === "ar";
  return (
    <div className="min-h-screen text-fg-1">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-[var(--content-max)] items-center justify-between px-[var(--gutter)]">
          <Link href="/cart" className="inline-flex items-center gap-2 nfr-label text-fg-2 hover:text-fg-1">
            <Icon name="chevron-left" size={16} className="rtl:rotate-180" />
            {isAr ? "العودة للحقيبة" : "Back to bag"}
          </Link>
          <BrandMark height={44} href="/" />
          <p className="inline-flex items-center gap-2 nfr-label text-fg-2">
            <Icon name="lock" size={14} />
            <span className="hidden sm:inline">{isAr ? "دفع آمن" : "Secure checkout"}</span>
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-6 md:py-10">
        {children}
      </div>
    </div>
  );
}
