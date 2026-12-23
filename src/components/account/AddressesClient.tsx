"use client";

import { useState } from "react";
import {
  createAddress,
  deleteAddress,
  setDefaultAddress,
  updateAddress,
  type AddressInput,
} from "@/app/actions/addresses";
import type { AccountAddress } from "@/data/account";
import { GOVERNORATES } from "@/lib/checkout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type Draft = AddressInput & { id?: string };

const emptyDraft = (): Draft => ({
  label: "Home",
  full_name: "",
  phone: "",
  line1: "",
  line2: "",
  city: "Cairo",
  governorate: "Cairo",
  area: "",
  is_default: false,
});

function draftFromAddress(addr: AccountAddress): Draft {
  const [line1 = "", ...rest] = addr.lines;
  const location = rest[rest.length - 1] ?? "";
  const parts = location.split(",").map((part) => part.trim());
  return {
    id: addr.id,
    label: addr.label,
    full_name: addr.name,
    phone: addr.phone,
    line1,
    line2: rest.length > 1 ? rest.slice(0, -1).join(", ") : "",
    area: parts.length > 2 ? parts[0] : "",
    city: parts.length >= 2 ? parts[parts.length - 2] : parts[0] || "Cairo",
    governorate: parts[parts.length - 1] || "Cairo",
    is_default: addr.isDefault,
  };
}

export function AddressesClient({ initial }: { initial: AccountAddress[] }) {
  const [list, setList] = useState<AccountAddress[]>(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);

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

  async function saveDraft() {
    if (!draft) return;
    if (!draft.full_name.trim() || !draft.phone.trim() || !draft.line1.trim()) {
      setMessage("Name, phone, and address line are required.");
      return;
    }
    setBusy(true);
    setMessage(null);
    const payload: AddressInput = {
      label: draft.label,
      full_name: draft.full_name.trim(),
      phone: draft.phone.trim(),
      line1: draft.line1.trim(),
      line2: draft.line2?.trim() || undefined,
      city: draft.city.trim(),
      governorate: draft.governorate.trim(),
      area: draft.area?.trim() || undefined,
      is_default: draft.is_default || list.length === 0,
    };
    const result = draft.id
      ? await updateAddress(draft.id, payload)
      : await createAddress(payload);
    setBusy(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setList((rows) => {
      if (draft.id) {
        return rows.map((row) => (row.id === draft.id ? result.address : row));
      }
      return [...rows, result.address];
    });
    setDraft(null);
  }

  return (
    <div className="space-y-4">
      {message ? <p className="text-sm text-fg-1">{message}</p> : null}

      {draft ? (
        <div className="border border-line p-5">
          <p className="nfr-label text-fg-1">{draft.id ? "Edit address" : "New address"}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Label" htmlFor="label">
              <Input
                id="label"
                value={draft.label ?? ""}
                onChange={(e) => setDraft({ ...draft, label: e.target.value })}
              />
            </Field>
            <Field label="Full name" htmlFor="full_name">
              <Input
                id="full_name"
                value={draft.full_name}
                onChange={(e) => setDraft({ ...draft, full_name: e.target.value })}
              />
            </Field>
            <Field label="Phone" htmlFor="phone">
              <Input
                id="phone"
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              />
            </Field>
            <Field label="Governorate" htmlFor="governorate">
              <select
                id="governorate"
                value={draft.governorate}
                onChange={(e) => setDraft({ ...draft, governorate: e.target.value })}
                className="min-h-11 w-full border border-line-strong bg-ink-1000 px-3 text-sm"
              >
                {GOVERNORATES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Address line 1" htmlFor="line1">
              <Input
                id="line1"
                value={draft.line1}
                onChange={(e) => setDraft({ ...draft, line1: e.target.value })}
              />
            </Field>
            <Field label="Address line 2" htmlFor="line2">
              <Input
                id="line2"
                value={draft.line2 ?? ""}
                onChange={(e) => setDraft({ ...draft, line2: e.target.value })}
              />
            </Field>
            <Field label="City" htmlFor="city">
              <Input
                id="city"
                value={draft.city}
                onChange={(e) => setDraft({ ...draft, city: e.target.value })}
              />
            </Field>
            <Field label="Area" htmlFor="area">
              <Input
                id="area"
                value={draft.area ?? ""}
                onChange={(e) => setDraft({ ...draft, area: e.target.value })}
              />
            </Field>
          </div>
          <label className="mt-4 flex items-center gap-3 text-sm text-fg-2">
            <input
              type="checkbox"
              checked={Boolean(draft.is_default)}
              onChange={(e) => setDraft({ ...draft, is_default: e.target.checked })}
              className="size-4 appearance-none border border-line-strong checked:border-fg-1 checked:bg-fg-1"
            />
            Set as default
          </label>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button type="button" loading={busy} disabled={busy} onClick={() => void saveDraft()}>
              {busy ? "Saving…" : "Save address"}
            </Button>
            <Button type="button" variant="secondary" disabled={busy} onClick={() => setDraft(null)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((addr) => (
          <article key={addr.id} className="border border-line p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="nfr-label text-fg-1">{addr.label}</h2>
              {addr.isDefault ? <Badge tone="solid">Default</Badge> : null}
            </div>
            <p className="mt-3 text-sm text-fg-1" data-no-translate>{addr.name}</p>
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
                onClick={() => setDraft(draftFromAddress(addr))}
              >
                Edit
              </button>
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
          onClick={() => setDraft({ ...emptyDraft(), is_default: list.length === 0 })}
          disabled={busy || draft != null}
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
