"use client";

import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/cn";

/**
 * Minimal monochrome EN/AR switch. Shows "عربي" while the site is in English
 * and "EN" while it is in Arabic. `variant="menu"` is the wider row used at
 * the top of the mobile menu drawer.
 */
export function LanguageToggle({
  variant = "header",
  className,
  tabIndex,
}: {
  variant?: "header" | "menu";
  className?: string;
  tabIndex?: number;
}) {
  const { lang, toggle } = useI18n();
  const isArabic = lang === "ar";
  const label = isArabic ? "EN" : "عربي";

  return (
    <button
      type="button"
      onClick={toggle}
      data-no-translate
      lang={isArabic ? "en" : "ar"}
      dir={isArabic ? "ltr" : "rtl"}
      aria-label={isArabic ? "Switch to English" : "التبديل إلى العربية"}
      title={isArabic ? "Switch to English" : "التبديل إلى العربية"}
      tabIndex={tabIndex}
      className={cn(
        "focus-ring inline-flex items-center justify-center border border-line-strong bg-transparent font-semibold text-fg-1 transition-colors hover:border-fg-1 hover:bg-fg-1 hover:text-ink-1000",
        variant === "header"
          ? "h-9 min-w-11 px-3 text-[12px] tracking-[0.04em]"
          : "min-h-11 w-full justify-between border-line-strong px-4 text-[13px]",
        className,
      )}
    >
      {variant === "menu" ? (
        <>
          <span className="nfr-label text-fg-2">{isArabic ? "اللغة" : "Language"}</span>
          <span>{label}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
}
