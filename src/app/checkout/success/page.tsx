"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { BrandMark } from "@/components/ui/BrandMark";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { SmokeBand } from "@/components/ui/Atmosphere";

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<p className="p-10 text-sm text-fg-3">Loading…</p>}>
      <SuccessContent />
    </Suspense>
  );
}

function SuccessContent() {
  const params = useSearchParams();
  const order = params.get("order") || "NFR-00000";
  const token = params.get("token") || "";
  const email = params.get("email") || "your email";
  const city = params.get("city") || "Egypt";
  const method = params.get("method") || "cod";
  const [password, setPassword] = useState("");
  const masked =
    email.includes("@")
      ? `${email[0]}•••@${email.split("@")[1]}`
      : email;

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink-1000">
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

      <div className="pointer-events-none absolute inset-0">
        <SmokeBand variant="top" />
        <SmokeBand variant="bottom" />
      </div>

      <div className="relative z-10 mx-auto max-w-2xl px-[var(--gutter)] py-16 text-center md:py-24">
        <span className="inline-flex size-14 items-center justify-center rounded-full border border-fg-1 text-fg-1 shadow-[var(--glow-sm)]">
          <Icon name="check" />
        </span>
        <p className="nfr-label mt-6 text-fg-3">Order confirmed</p>
        <h1 className="font-display nfr-display-m mt-3 text-glow">You&apos;re in.</h1>
        <p className="mt-4 text-sm text-fg-2">
          Order #{order} is confirmed. A receipt is on its way to {masked}.
        </p>

        <div className="mt-10 grid gap-6 border border-line p-6 text-left sm:grid-cols-3">
          <div>
            <p className="nfr-label text-fg-3">Estimated delivery</p>
            <p className="mt-2 text-sm text-fg-1">3–5 business days</p>
          </div>
          <div>
            <p className="nfr-label text-fg-3">Shipping to</p>
            <p className="mt-2 text-sm text-fg-1">
              {city}, EG
            </p>
          </div>
          <div>
            <p className="nfr-label text-fg-3">Paid with</p>
            <p className="mt-2 text-sm text-fg-1">
              {method === "cod"
                ? "Cash on delivery"
                : method === "wallet"
                  ? "Mobile wallet"
                  : "Card"}
            </p>
          </div>
        </div>

        <div className="mt-8 border border-line p-6 text-left">
          <p className="nfr-label text-fg-1">Guest? Save your details</p>
          <p className="mt-2 text-sm text-fg-3">
            Set a password to track this order and check out faster next time.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Input
              type="password"
              placeholder="Create password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="flex-1"
            />
            <Button href="/signup" variant="secondary">
              Create account
            </Button>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button
            href={
              token
                ? `/track?token=${encodeURIComponent(token)}`
                : `/track?order=${encodeURIComponent(order)}`
            }
          >
            Track order
          </Button>
          <Button href="/shop" variant="secondary">
            Continue shopping
          </Button>
        </div>
      </div>
    </div>
  );
}
