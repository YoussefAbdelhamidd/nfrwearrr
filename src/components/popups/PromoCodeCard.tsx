"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { MEMBER_PROMO_CODE } from "./promo";

/** Bold WELCOME10 code with a one-click copy button. */
export function PromoCodeCard({ compact = false }: { compact?: boolean }) {
  const { lang } = useI18n();
  const isAr = lang === "ar";
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(MEMBER_PROMO_CODE);
    } catch {
      const el = document.createElement("textarea");
      el.value = MEMBER_PROMO_CODE;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand("copy");
      } catch {
        /* ignore */
      }
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  return (
    <div
      className={cn(
        "flex items-stretch border border-dashed border-fg-1 bg-ink-950",
        compact ? "" : "shadow-[var(--glow-sm)]",
      )}
      dir="ltr"
    >
      <div className={cn("flex flex-1 items-center justify-center", compact ? "px-4 py-3" : "px-5 py-4")}>
        <span
          className={cn(
            "font-mono font-bold tracking-[0.28em] text-fg-1 text-glow",
            compact ? "text-xl" : "text-3xl sm:text-4xl",
          )}
          data-testid="member-promo-code"
        >
          {MEMBER_PROMO_CODE}
        </span>
      </div>
      <button
        type="button"
        onClick={copy}
        className={cn(
          "nfr-label flex min-w-[104px] items-center justify-center gap-2 border-s border-dashed border-fg-1 px-4 transition-colors",
          copied ? "bg-fg-1 text-ink-1000" : "text-fg-1 hover:bg-fg-1 hover:text-ink-1000",
        )}
        aria-live="polite"
      >
        {copied ? <Icon name="check" size={14} /> : null}
        <span dir={isAr ? "rtl" : "ltr"}>
          {copied ? (isAr ? "تم النسخ!" : "Copied!") : isAr ? "نسخ الكود" : "Copy Code"}
        </span>
      </button>
    </div>
  );
}
