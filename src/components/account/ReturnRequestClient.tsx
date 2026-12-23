"use client";

import { useMemo, useState } from "react";
import { requestReturn } from "@/app/actions/returns";
import type { AccountOrderItem } from "@/data/account";
import { Button } from "@/components/ui/Button";
import { Field, TextArea } from "@/components/ui/Field";

export function ReturnRequestClient({
  orderId,
  orderStatus,
  items,
}: {
  orderId: string;
  orderStatus: string;
  items: AccountOrderItem[];
}) {
  const canReturn = orderStatus === "shipped" || orderStatus === "delivered";
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const lines = useMemo(
    () =>
      Object.entries(selected)
        .filter(([, qty]) => qty > 0)
        .map(([id, quantity]) => ({ order_item_id: Number(id), quantity })),
    [selected],
  );

  if (!canReturn) {
    return (
      <p className="text-sm text-fg-3">
        Returns open after the order ships or is delivered.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {!open ? (
        <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
          Request a return
        </Button>
      ) : (
        <div className="border border-line p-5">
          <p className="nfr-label text-fg-1">Select items to return</p>
          <ul className="mt-4 space-y-3">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <p className="text-fg-1" data-no-translate>{item.name}</p>
                  <p className="text-fg-3">
                    Size {item.size} · Qty {item.qty}
                  </p>
                </div>
                <select
                  className="min-h-10 border border-line-strong bg-ink-1000 px-3 text-sm"
                  value={selected[item.id] ?? 0}
                  onChange={(e) =>
                    setSelected((prev) => ({ ...prev, [item.id]: Number(e.target.value) }))
                  }
                >
                  {Array.from({ length: item.qty + 1 }).map((_, qty) => (
                    <option key={qty} value={qty}>
                      {qty}
                    </option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
          <Field label="Note (optional)" className="mt-5" htmlFor="return-note">
            <TextArea
              id="return-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Fit issue, wrong size, etc."
            />
          </Field>
          {message ? <p className="mt-3 text-sm text-fg-1">{message}</p> : null}
          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              type="button"
              loading={busy} disabled={busy || lines.length === 0}
              onClick={() => {
                setBusy(true);
                setMessage(null);
                void requestReturn({
                  orderId,
                  reasonCode: "change_of_mind",
                  reasonNote: note.trim() || undefined,
                  items: lines,
                }).then((result) => {
                  setBusy(false);
                  if (!result.ok) {
                    setMessage(result.message);
                    return;
                  }
                  setMessage(`Return #${result.id} opened (${result.status}).`);
                  setOpen(false);
                });
              }}
            >
              {busy ? "Submitting…" : "Submit return"}
            </Button>
            <Button type="button" variant="secondary" disabled={busy} onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
      {message && !open ? <p className="text-sm text-fg-1">{message}</p> : null}
    </div>
  );
}
