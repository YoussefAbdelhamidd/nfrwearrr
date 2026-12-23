"use client";

import { useActionState, useMemo, useState } from "react";
import { updatePassword } from "@/app/actions/account";
import { emptyAuthState } from "@/lib/auth";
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
          className={cn("flex items-center gap-2 text-[12px]", c.ok ? "text-fg-1" : "text-fg-3")}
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
  name,
  label,
  value,
  onChange,
  autoComplete,
  error,
  children,
}: {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
  error?: string;
  children?: React.ReactNode;
}) {
  const [show, setShow] = useState(false);
  return (
    <Field label={label} htmlFor={id} error={error}>
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          className="pe-16"
          required
        />
        <button
          type="button"
          className="absolute end-3 top-1/2 -translate-y-1/2 nfr-label text-fg-2 hover:text-fg-1"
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
  const [state, action, pending] = useActionState(updatePassword, emptyAuthState);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [allDevices, setAllDevices] = useState(true);

  return (
    <form action={action} className="max-w-xl space-y-5">
      <PasswordField
        id="current"
        name="current_password"
        label="Current password"
        value={current}
        onChange={setCurrent}
        autoComplete="current-password"
        error={state.fieldErrors.current_password}
      />
      <PasswordField
        id="next"
        name="password"
        label="New password"
        value={next}
        onChange={setNext}
        autoComplete="new-password"
        error={state.fieldErrors.password}
      >
        <StrengthChecks value={next} />
      </PasswordField>
      <PasswordField
        id="confirm"
        name="password_confirmation"
        label="Confirm new password"
        value={confirm}
        onChange={setConfirm}
        autoComplete="new-password"
        error={state.fieldErrors.password_confirmation}
      />

      <label className="flex items-center gap-3 text-sm text-fg-2">
        <input
          type="checkbox"
          name="logout_others"
          checked={allDevices}
          onChange={(e) => setAllDevices(e.target.checked)}
          className="size-4 appearance-none border border-line-strong checked:border-fg-1 checked:bg-fg-1"
        />
        Log out of all other devices
      </label>

      {state.message ? <p className="nfr-label text-fg-1">{state.message}</p> : null}

      <Button type="submit" loading={pending} disabled={pending}>
        {pending ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}
