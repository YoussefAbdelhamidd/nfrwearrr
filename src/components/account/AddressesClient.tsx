"use client";

import { useState } from "react";
import { accountAddresses, type AccountAddress } from "@/data/account";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export function AddressesClient() {
  const [list, setList] = useState<AccountAddress[]>(accountAddresses);

  function setDefault(id: string) {
    setList((rows) => rows.map((a) => ({ ...a, isDefault: a.id === id })));
  }

  function remove(id: string) {
    setList((rows) => {
      const next = rows.filter((a) => a.id !== id);
      if (next.length && !next.some((a) => a.isDefault)) {
        next[0] = { ...next[0], isDefault: true };
      }
      return next;
    });
  }

  function add() {
    const id = `addr-${Date.now()}`;
    setList((rows) => [
      ...rows,
      {
        id,
        label: "New",
        name: "Ahmed Magdy",
        lines: ["Add street", "City"],
        phone: "+20 100 000 0000",
        isDefault: rows.length === 0,
      },
    ]);
  }

  return (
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
            <button type="button" className="nfr-label text-fg-1 underline underline-offset-4">
              Edit
            </button>
            <button
              type="button"
              className="nfr-label text-fg-1 underline underline-offset-4"
              onClick={() => remove(addr.id)}
            >
              Delete
            </button>
            {!addr.isDefault ? (
              <button
                type="button"
                className="nfr-label text-fg-2 underline underline-offset-4 hover:text-fg-1"
                onClick={() => setDefault(addr.id)}
              >
                Set as default
              </button>
            ) : null}
          </div>
        </article>
      ))}

      <button
        type="button"
        onClick={add}
        className={cn(
          "flex min-h-[180px] flex-col items-center justify-center gap-3 border border-dashed border-line-strong text-fg-2 transition-colors hover:border-fg-1 hover:text-fg-1",
        )}
      >
        <Icon name="plus" size={20} />
        <span className="nfr-label">Add new address</span>
      </button>
    </div>
  );
}
