"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { lookupOrder, uploadPaymentProof } from "@/app/actions/orders";
import { Button } from "@/components/ui/Button";

function TrackForm() {
  const params = useSearchParams();
  const [token, setToken] = useState(params.get("token") ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<Record<string, unknown> | null>(null);
  const [proofRef, setProofRef] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofMessage, setProofMessage] = useState<string | null>(null);

  async function lookup(nextToken = token) {
    setBusy(true);
    setError(null);
    setOrder(null);
    setProofMessage(null);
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

  async function uploadProof() {
    if (!order || !proofFile || !proofRef.trim()) {
      setProofMessage("Reference and file are required.");
      return;
    }
    setBusy(true);
    setProofMessage(null);
    try {
      const form = new FormData();
      form.append("transfer_reference", proofRef.trim());
      form.append("file", proofFile);
      form.append("tracking_token", token.trim());
      const uploaded = await uploadPaymentProof(String(order.id), form);
      if (!uploaded.ok) throw new Error(uploaded.message);
      setProofMessage("Proof submitted for review.");
      await lookup();
    } catch (err) {
      setProofMessage(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  const payment = order?.payment as Record<string, unknown> | undefined;
  const needsProof = payment?.method === "instapay" && payment?.status !== "paid";

  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <p className="text-[11px] uppercase tracking-[0.22em] text-gold">NFR — Orders</p>
      <h1 className="mt-3 font-display text-4xl tracking-wide text-gold">TRACK ORDER</h1>
      <p className="mt-4 text-sm text-muted">
        Enter the tracking token from your checkout confirmation.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-xs uppercase tracking-wider text-muted">
          Tracking token
          <input
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="mt-1 w-full border border-border bg-surface px-3 py-3 text-sm text-foreground outline-none focus:border-gold"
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
          <p className="font-display text-2xl text-gold">{String(order.order_number ?? "")}</p>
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
              <p className="text-[11px] uppercase tracking-[0.16em] text-gold">InstaPay proof</p>
              <p className="text-xs text-muted">
                Transfer to the published NFR InstaPay destination, then upload reference + evidence.
              </p>
              <input
                value={proofRef}
                onChange={(e) => setProofRef(e.target.value)}
                placeholder="Transfer reference"
                className="w-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-gold"
              />
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => setProofFile(e.target.files?.[0] ?? null)}
                className="w-full text-xs text-muted"
              />
              <Button type="button" variant="filled" className="w-full" disabled={busy} onClick={() => void uploadProof()}>
                Upload proof
              </Button>
              {proofMessage ? <p className="text-xs text-gold">{proofMessage}</p> : null}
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
