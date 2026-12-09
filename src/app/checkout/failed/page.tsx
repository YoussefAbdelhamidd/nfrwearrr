"use client";

import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export default function CheckoutFailedPage() {
  return (
    <div className="min-h-screen bg-ink-1000">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-[var(--content-max)] items-center justify-between px-[var(--gutter)]">
          <Link href="/cart" className="nfr-label text-fg-2 hover:text-fg-1">
            ← Back to bag
          </Link>
          <BrandMark size={22} />
          <p className="inline-flex items-center gap-2 nfr-label text-fg-2">
            <Icon name="lock" size={14} />
            Secure checkout
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-xl px-[var(--gutter)] py-16 text-center md:py-24">
        <div className="border border-fg-1 bg-white px-6 py-6 text-black shadow-[var(--glow-btn)]">
          <p className="nfr-label">Payment failed</p>
          <p className="mt-3 text-sm">
            Your card was declined by the issuer. You haven&apos;t been charged — your bag
            and details are saved.
          </p>
        </div>
        <p className="mt-6 text-sm text-fg-3">
          Card checkout is provider-ready (Kashier) but not live yet. Use cash on delivery
          or try again from checkout.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/checkout">Try again</Button>
          <Button href="/checkout" variant="secondary">
            Pay on delivery instead
          </Button>
        </div>
      </div>
    </div>
  );
}
