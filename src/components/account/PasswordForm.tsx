"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

function StrengthChecks({ value }: { value: string }) {
  const checks = useMemo(
    () => [
      { ok: value.length >= 8, label: "At least 8 characters" },
      { ok: /\d/.test(value), label: "Contains a number" },
      { ok: /[^A-Za-z0-9]/.test(value), label: "Contains a symbol" },
    ],
    [value],
  );

  return (
    <ul className="mt-3 space-y-1.5">
      {checks.map((c) => (
        <li
          key={c.label}
          className={cn(
            "flex items-center gap-2 text-[12px]",
            c.ok ? "text-fg-1" : "text-fg-3",
          )}
        >
          <Icon name="check" size={12} />
          {c.label}
        </li>
      ))}
    </ul>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
  children?: React.ReactNode;
}) {
  const [show, setShow] = useState(false);
  return (
    <Field label={label} htmlFor={id}>
      <div className="relative">
        <Input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          className="pr-16"
        />
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 nfr-label text-fg-2 hover:text-fg-1"
          onClick={() => setShow((s) => !s)}
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {children}
    </Field>
  );
}

export function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [allDevices, setAllDevices] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (next !== confirm) {
      setMessage("New passwords do not match.");
      return;
    }
    if (next.length < 8 || !/\d/.test(next) || !/[^A-Za-z0-9]/.test(next)) {
      setMessage("Choose a stronger password.");
      return;
    }
    void allDevices;
    setMessage("Password updated.");
  }

  return (
    <form onSubmit={submit} className="max-w-xl space-y-5">
      <PasswordField
        id="current"
        label="Current password"
        value={current}
        onChange={setCurrent}
        autoComplete="current-password"
      />
      <PasswordField
        id="next"
        label="New password"
        value={next}
        onChange={setNext}
        autoComplete="new-password"
      >
        <StrengthChecks value={next} />
      </PasswordField>
      <PasswordField
        id="confirm"
        label="Confirm new password"
        value={confirm}
        onChange={setConfirm}
        autoComplete="new-password"
      />

      <label className="flex items-center gap-3 text-sm text-fg-2">
        <input
          type="checkbox"
          checked={allDevices}
          onChange={(e) => setAllDevices(e.target.checked)}
          className="size-4 appearance-none border border-line-strong checked:border-fg-1 checked:bg-fg-1"
        />
        Log out of all other devices
      </label>

      {message ? <p className="nfr-label text-fg-1">{message}</p> : null}

      <Button type="submit">Update password</Button>
    </form>
  );
}
