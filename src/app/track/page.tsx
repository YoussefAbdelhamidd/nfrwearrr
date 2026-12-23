"use client";

import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { lookupOrder } from "@/app/actions/orders";
import { OrderStatusBadge } from "@/components/account/OrderStatusBadge";
import { OrderTracker } from "@/components/account/OrderTracker";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Field";
import { SmokeBand } from "@/components/ui/Atmosphere";
import { mapApiOrder } from "@/lib/account-orders";
import { formatPrice } from "@/lib/catalog";
import { INSTAPAY_DESTINATION, whatsappProofUrl, WHATSAPP_NUMBER } from "@/lib/payments";
import type { AccountOrder } from "@/data/account";
import { TrackSkeleton } from "@/components/ui/Skeletons";

function TrackForm() {
  const params = useSearchParams();
  const [token, setToken] = useState(params.get("token") ?? params.get("order") ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [raw, setRaw] = useState<Record<string, unknown> | null>(null);

  async function lookup(nextToken = token) {
    setBusy(true);
    setError(null);
    setRaw(null);
    try {
      const res = await lookupOrder(nextToken.trim());
      if (!res.ok) throw new Error(res.message);
      setRaw(res.order as Record<string, unknown>);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to track order");
    } finally {
      setBusy(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await lookup();
  }

  useEffect(() => {
    const fromUrl = params.get("token") ?? params.get("order");
    if (!fromUrl) return;
    const timer = window.setTimeout(() => {
      void lookup(fromUrl);
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const order = useMemo(() => {
    if (!raw) return null;
    return mapApiOrder(raw as Parameters<typeof mapApiOrder>[0], true);
  }, [raw]);

  const payment = raw?.payment as Record<string, unknown> | undefined;
  const shipment = raw?.shipment as Record<string, unknown> | undefined;
  const needsProof = payment?.method === "instapay" && payment?.status !== "paid";
  const orderNumber = order?.number ?? "";

  return (
    <div className="relative overflow-hidden">
      <SmokeBand className="pointer-events-none absolute inset-x-0 top-0 h-48 opacity-40" />

      <div className="relative mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-14 md:py-20">
        <p className="nfr-label text-fg-2">NFR — Orders</p>
        <h1 className="mt-3 font-display text-[clamp(36px,6vw,56px)] leading-none text-glow">
          Track order
        </h1>
        <p className="mt-4 max-w-lg text-sm text-fg-3">
          Paste the tracking token from your confirmation email or checkout success screen.
        </p>

        <form
          onSubmit={onSubmit}
          className="mt-8 grid max-w-xl gap-3 border border-line bg-ink-950/80 p-4 sm:grid-cols-[1fr_auto] sm:items-end sm:p-5"
        >
          <label className="block min-w-0">
            <span className="nfr-label text-fg-3">Tracking token</span>
            <Input
              className="mt-2"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste token…"
              required
              autoComplete="off"
            />
          </label>
          <Button type="submit" className="w-full sm:min-w-[140px]" loading={busy} disabled={busy}>
            {busy ? "Looking up…" : "Track"}
          </Button>
        </form>

        {error ? (
          <p className="mt-4 max-w-xl border border-fg-1 px-3 py-2 text-sm text-fg-1" role="alert">
            {error}
          </p>
        ) : null}

        {order ? (
          <TrackResult
            order={order}
            shipment={shipment}
            payment={payment}
            needsProof={needsProof}
            orderNumber={orderNumber}
          />
        ) : null}
      </div>
    </div>
  );
}

function TrackResult({
  order,
  shipment,
  payment,
  needsProof,
  orderNumber,
}: {
  order: AccountOrder;
  shipment?: Record<string, unknown>;
  payment?: Record<string, unknown>;
  needsProof: boolean;
  orderNumber: string;
}) {
  return (
    <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className="space-y-6">
        <div className="border border-line bg-ink-950/60 p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="nfr-label text-fg-3">Order</p>
              <p className="mt-2 font-display text-[32px] leading-none text-glow md:text-[40px]">
                {order.number}
              </p>
              <p className="mt-3 text-sm text-fg-3">
                Placed {order.placedAt}
                {order.itemCount ? ` · ${order.itemCount} items` : null}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <OrderStatusBadge status={order.status} />
              <Badge tone="outline" className="gap-1.5">
                <Icon name="layers" size={11} />
                {order.paymentLabel}
              </Badge>
            </div>
          </div>

          <div className="mt-8 border-t border-line pt-8">
            <p className="nfr-label text-fg-1">Shipment progress</p>
            <div className="mt-6">
              <OrderTracker steps={order.tracker} orientation="vertical" />
            </div>
          </div>

          {shipment?.tracking_number || shipment?.status ? (
            <div className="mt-6 flex flex-wrap items-center gap-3 border border-line px-4 py-3">
              <Icon name="truck" size={16} className="text-fg-1" />
              <div className="min-w-0 text-sm">
                <p className="text-fg-1">
                  Courier status:{" "}
                  <span className="uppercase tracking-wider">
                    {String(shipment.status ?? "pending").replaceAll("_", " ")}
                  </span>
                </p>
                {shipment.tracking_number ? (
                  <p className="mt-1 text-fg-3">
                    Tracking no.{" "}
                    <span className="font-mono text-fg-1">{String(shipment.tracking_number)}</span>
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        {order.items.length > 0 ? (
          <div className="border border-line">
            <div className="border-b border-line px-5 py-4">
              <p className="nfr-label text-fg-1">Items in this order</p>
            </div>
            <ul className="divide-y divide-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 px-5 py-4">
                  <div className="relative h-20 w-16 shrink-0 bg-ink-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-1" data-no-translate>
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-wider text-fg-3">
                      Size {item.size} · Qty {item.qty}
                    </p>
                  </div>
                  <p className="text-sm text-fg-1">
                    {formatPrice(item.unitPrice * item.qty, order.currency)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <aside className="space-y-6 lg:sticky lg:top-8 lg:self-start">
        <div className="border border-line p-5">
          <div className="flex items-center gap-2">
            <Icon name="location" size={16} className="text-fg-1" />
            <p className="nfr-label text-fg-1">Shipping address</p>
          </div>
          <p className="mt-4 text-sm font-semibold text-fg-1" data-no-translate>{order.shippingAddress.name}</p>
          {order.shippingAddress.lines.map((line) => (
            <p key={line} className="mt-1 text-sm text-fg-2">
              {line}
            </p>
          ))}
          {order.shippingAddress.phone && order.shippingAddress.phone !== "—" ? (
            <p className="mt-3 text-sm text-fg-3">{order.shippingAddress.phone}</p>
          ) : null}
        </div>

        <div className="border border-line p-5">
          <p className="nfr-label text-fg-1">Payment</p>
          <p className="mt-3 text-sm text-fg-1">{order.paymentLabel}</p>
          {payment?.status ? (
            <p className="mt-1 text-sm capitalize text-fg-3">
              Status: {String(payment.status).replaceAll("_", " ")}
            </p>
          ) : null}
          <p className="mt-4 font-display text-[28px] leading-none text-glow">
            {formatPrice(order.total, order.currency)}
          </p>
        </div>

        {needsProof ? (
          <div className="border border-fg-1 bg-white p-5 text-black shadow-[var(--glow-btn)]">
            <p className="nfr-label">InstaPay proof needed</p>
            <p className="mt-3 text-sm">
              Transfer to <span className="font-semibold">{INSTAPAY_DESTINATION}</span>, then send the
              screenshot on WhatsApp
              {WHATSAPP_NUMBER ? ` (${WHATSAPP_NUMBER})` : ""} with order {orderNumber}.
            </p>
            <a
              href={whatsappProofUrl(orderNumber)}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center border border-black bg-black px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-white"
            >
              Send proof on WhatsApp
            </a>
          </div>
        ) : null}

        <Button href="/contact" variant="secondary" className="w-full">
          Need help with this order?
        </Button>
      </aside>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<TrackSkeleton />}>
      <TrackForm />
    </Suspense>
  );
}
