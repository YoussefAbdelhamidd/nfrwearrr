"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { lookupOrder } from "@/app/actions/orders";
import { Button } from "@/components/ui/Button";
import { INSTAPAY_DESTINATION, whatsappProofUrl, WHATSAPP_NUMBER } from "@/lib/payments";

function TrackForm() {
  const params = useSearchParams();
  const [token, setToken] = useState(params.get("token") ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<Record<string, unknown> | null>(null);
  async function lookup(nextToken = token) {
    setBusy(true);
    setError(null);
    setOrder(null);
    try {
      const res = await lookupOrder(nextToken.trim());
      if (!res.ok) throw new Error(res.message);
      setOrder(res.order);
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
    const tokenFromUrl = params.get("token");
    if (!tokenFromUrl) return;
    const timer = window.setTimeout(() => {
      void lookup(tokenFromUrl);
    }, 0);
    return () => window.clearTimeout(timer);
    // lookup is recreated each render and only the URL token should start a lookup.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const payment = order?.payment as Record<string, unknown> | undefined;
  const needsProof = payment?.method === "instapay" && payment?.status !== "paid";
  const orderNumber = String(order?.order_number ?? "");

  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <p className="text-[11px] uppercase tracking-[0.22em] text-fg-1">NFR — Orders</p>
      <h1 className="mt-3 font-display text-4xl tracking-wide text-fg-1">TRACK ORDER</h1>
      <p className="mt-4 text-sm text-muted">
        Enter the tracking token from your checkout confirmation.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-xs uppercase tracking-wider text-muted">
          Tracking token
          <input
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="mt-1 w-full border border-border bg-surface px-3 py-3 text-sm text-foreground outline-none focus:border-fg-1"
            required
          />
        </label>
        <Button type="submit" variant="filled" className="w-full" disabled={busy}>
          {busy ? "LOOKING UP…" : "TRACK"}
        </Button>
      </form>

      {error ? <p className="mt-4 text-sm text-error">{error}</p> : null}

      {order ? (
        <div className="mt-8 border border-border bg-surface p-5">
          <p className="font-display text-2xl text-fg-1">{String(order.order_number ?? "")}</p>
          <p className="mt-2 text-sm uppercase tracking-wider text-muted">
            Status: {String(order.status ?? "").replaceAll("_", " ")}
          </p>
          <p className="mt-2 text-sm text-muted">
            Total: {String(order.currency ?? "")} {String(order.grand_total ?? "")}
          </p>
          {payment ? (
            <p className="mt-2 text-sm text-muted">
              Payment: {String(payment.method)} · {String(payment.status)}
            </p>
          ) : null}
          {order.shipment ? (
            <p className="mt-2 text-sm text-muted">
              Shipment: {String((order.shipment as Record<string, unknown>).status ?? "")}
              {(order.shipment as Record<string, unknown>).tracking_number
                ? ` · ${(order.shipment as Record<string, unknown>).tracking_number}`
                : ""}
            </p>
          ) : null}

          {needsProof ? (
            <div className="mt-6 space-y-3 border-t border-border pt-5">
              <p className="text-[11px] uppercase tracking-[0.16em] text-fg-1">InstaPay proof</p>
              <p className="text-xs text-muted">
                Transfer to <span className="text-fg-1">{INSTAPAY_DESTINATION}</span>, then send the
                screenshot on WhatsApp
                {WHATSAPP_NUMBER ? ` (${WHATSAPP_NUMBER})` : ""} with order {orderNumber}.
              </p>
              <a
                href={whatsappProofUrl(orderNumber)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center border border-white bg-white px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-black"
              >
                Send proof on WhatsApp
              </a>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="px-5 py-16 text-muted">Loading…</div>}>
      <TrackForm />
    </Suspense>
  );
}
