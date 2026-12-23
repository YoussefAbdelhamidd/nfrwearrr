"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { BrandMark } from "@/components/ui/BrandMark";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import {
  INSTAPAY_DESTINATION,
  paymentMethodLabel,
  whatsappProofUrl,
} from "@/lib/payments";
import { OrderConfirmationSkeleton } from "@/components/ui/Skeletons";

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<OrderConfirmationSkeleton />}>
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
  const instapay = params.get("instapay") || INSTAPAY_DESTINATION;
  const wa = params.get("wa") || whatsappProofUrl(order);
  const isInstapay = method === "instapay";
  const signedIn = params.get("signed_in") === "1";
  const [password, setPassword] = useState("");
  const masked =
    email.includes("@")
      ? `${email[0]}•••@${email.split("@")[1]}`
      : email;

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink-1000">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-[var(--content-max)] items-center justify-between px-[var(--gutter)]">
          <Link href="/shop" className="nfr-label text-fg-2 hover:text-fg-1">
            ← Continue shopping
          </Link>
          <BrandMark size={22} />
          <p className="inline-flex items-center gap-2 nfr-label text-fg-2">
            <Icon name="lock" size={14} />
            Secure checkout
          </p>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-2xl px-[var(--gutter)] py-16 text-center md:py-24">
        <span className="inline-flex size-14 items-center justify-center rounded-full border border-fg-1 text-fg-1 shadow-[var(--glow-sm)]">
          <Icon name="check" />
        </span>
        <p className="nfr-label mt-6 text-fg-3">Order placed</p>
        <h1 className="font-display nfr-display-m mt-3 text-glow">You&apos;re in.</h1>
        <p className="mt-4 text-sm text-fg-2">
          Order #{order} is saved. A receipt is on its way to {masked}.
        </p>

        <div className="mt-10 grid gap-6 border border-line p-6 text-start sm:grid-cols-3">
          <div>
            <p className="nfr-label text-fg-3">Estimated delivery</p>
            <p className="mt-2 text-sm text-fg-1">3–5 business days</p>
          </div>
          <div>
            <p className="nfr-label text-fg-3">Shipping to</p>
            <p className="mt-2 text-sm text-fg-1">{city}, EG</p>
          </div>
          <div>
            <p className="nfr-label text-fg-3">Payment</p>
            <p className="mt-2 text-sm text-fg-1">{paymentMethodLabel(method)}</p>
          </div>
        </div>

        {isInstapay ? (
          <div className="mt-8 border border-fg-1 p-6 text-start">
            <p className="nfr-label text-fg-1">Next: pay with InstaPay</p>
            <ol className="mt-4 list-decimal space-y-2 ps-5 text-sm text-fg-2">
              <li>
                Transfer the order total to{" "}
                <span className="text-fg-1">{instapay}</span>.
              </li>
              <li>
                Open WhatsApp and send the transfer screenshot with order{" "}
                <span className="text-fg-1">#{order}</span>.
              </li>
              <li>We mark it paid after checking — then we confirm and ship.</li>
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center justify-center border border-white bg-white px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-black"
              >
                Send proof on WhatsApp
              </a>
              <Button
                href={
                  token
                    ? `/track?token=${encodeURIComponent(token)}`
                    : `/track?order=${encodeURIComponent(order)}`
                }
                variant="secondary"
              >
                Track order
              </Button>
            </div>
          </div>
        ) : (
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
        )}

        {signedIn ? (
          <div className="mt-8 border border-line p-6 text-start">
            <p className="nfr-label text-fg-1">Saved to your account</p>
            <p className="mt-2 text-sm text-fg-3">
              Track this order anytime from your account orders.
            </p>
            <Button href="/account/orders" variant="secondary" className="mt-4">
              View orders
            </Button>
          </div>
        ) : (
          <div className="mt-8 border border-line p-6 text-start">
            <p className="nfr-label text-fg-1">Guest? Save your details</p>
            <p className="mt-2 text-sm text-fg-3">
              Create an account to track this order and check out faster next time.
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
        )}
      </div>
    </div>
  );
}
