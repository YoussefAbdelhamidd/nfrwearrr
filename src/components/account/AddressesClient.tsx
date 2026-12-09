"use client";

import { useState } from "react";
import {
  createAddress,
  deleteAddress,
  setDefaultAddress,
} from "@/app/actions/addresses";
import type { AccountAddress } from "@/data/account";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export function AddressesClient({ initial }: { initial: AccountAddress[] }) {
  const [list, setList] = useState<AccountAddress[]>(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function setDefault(id: string) {
    setBusy(true);
    setMessage(null);
    const result = await setDefaultAddress(id, list);
    setBusy(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setList(result.addresses);
  }

  async function remove(id: string) {
    setBusy(true);
    setMessage(null);
    const result = await deleteAddress(id);
    setBusy(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setList((rows) => {
      const next = rows.filter((a) => a.id !== id);
      if (next.length && !next.some((a) => a.isDefault)) {
        next[0] = { ...next[0], isDefault: true };
      }
      return next;
    });
  }

  async function add() {
    setBusy(true);
    setMessage(null);
    const result = await createAddress({
      label: "Home",
      full_name: "NFR Customer",
      phone: "+20 100 000 0000",
      line1: "Add street",
      city: "Cairo",
      governorate: "Cairo",
      is_default: list.length === 0,
    });
    setBusy(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setList((rows) => [...rows, result.address]);
  }

  return (
    <div className="space-y-4">
      {message ? <p className="text-sm text-fg-1">{message}</p> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((addr) => (
          <article key={addr.id} className="border border-line p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="nfr-label text-fg-1">{addr.label}</h2>
              {addr.isDefault ? <Badge tone="solid">Default</Badge> : null}
            </div>
            <p className="mt-3 text-sm text-fg-1">{addr.name}</p>
            {addr.lines.map((line) => (
              <p key={line} className="text-sm text-fg-2">
                {line}
              </p>
            ))}
            <p className="mt-1 text-sm text-fg-3">{addr.phone}</p>
            <div className="mt-5 flex flex-wrap gap-4">
              <button
                type="button"
                disabled={busy}
                className="nfr-label text-fg-1 underline underline-offset-4 disabled:opacity-50"
                onClick={() => void remove(addr.id)}
              >
                Delete
              </button>
              {!addr.isDefault ? (
                <button
                  type="button"
                  disabled={busy}
                  className="nfr-label text-fg-2 underline underline-offset-4 hover:text-fg-1 disabled:opacity-50"
                  onClick={() => void setDefault(addr.id)}
                >
                  Set as default
                </button>
              ) : null}
            </div>
          </article>
        ))}

        <button
          type="button"
          onClick={() => void add()}
          disabled={busy}
          className={cn(
            "flex min-h-[180px] flex-col items-center justify-center gap-3 border border-dashed border-line-strong text-fg-2 transition-colors hover:border-fg-1 hover:text-fg-1 disabled:opacity-50",
          )}
        >
          <Icon name="plus" size={20} />
          <span className="nfr-label">Add new address</span>
        </button>
      </div>
    </div>
  );
}
