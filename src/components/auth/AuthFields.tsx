"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export function AuthField({
  label,
  name,
  type = "text",
  autoComplete,
  inputMode,
  required,
  error,
  defaultValue,
  placeholder,
  className,
  value,
  onChange,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  required?: boolean;
  error?: string;
  defaultValue?: string;
  placeholder?: string;
  className?: string;
  value?: string;
  onChange?: (value: string) => void;
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={className}>
      <label className="mb-2 block nfr-label text-fg-3" htmlFor={name}>
        {label}
        {required ? <span className="text-fg-1"> *</span> : null}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={isPassword && show ? "text" : type}
          autoComplete={autoComplete}
          inputMode={inputMode}
          required={required}
          defaultValue={value === undefined ? defaultValue : undefined}
          value={value}
          placeholder={placeholder}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          className={cn(
            "min-h-12 w-full border bg-ink-1000 px-4 text-[14px] text-fg-1 outline-none transition-[box-shadow,border-color] placeholder:text-fg-disabled focus-visible:shadow-[var(--focus-ring)]",
            isPassword && "pr-16",
            error ? "border-2 border-fg-1" : "border-line-strong",
          )}
          aria-invalid={Boolean(error)}
        />
        {isPassword ? (
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 nfr-label text-fg-2 hover:text-fg-1"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => setShow((v) => !v)}
          >
            {show ? "Hide" : "Show"}
          </button>
        ) : null}
      </div>
      {error ? (
        <p className="mt-2 nfr-label text-fg-1" role="alert">
          Error — {error}
        </p>
      ) : null}
    </div>
  );
}

export function PasswordRules({ password }: { password: string }) {
  const rules = [
    { ok: password.length >= 8, label: "At least 8 characters" },
    { ok: /\d/.test(password), label: "Contains a number" },
    { ok: /[^A-Za-z0-9]/.test(password), label: "Contains a symbol" },
  ];
  const strength = rules.filter((r) => r.ok).length;

  return (
    <div className="mt-3">
      <div className="h-px w-full bg-line">
        <div
          className="h-px bg-fg-1 transition-[width]"
          style={{ width: `${(strength / rules.length) * 100}%` }}
        />
      </div>
      <p className="mt-2 nfr-label text-fg-3">
        {strength === 3 ? "Strong" : strength === 2 ? "Almost" : "Weak"} · 8+ chars, a
        number and a symbol
      </p>
      <ul className="mt-3 space-y-1.5">
        {rules.map((rule) => (
          <li
            key={rule.label}
            className={cn(
              "flex items-center gap-2 text-[12px]",
              rule.ok ? "text-fg-1" : "text-fg-disabled",
            )}
          >
            <span
              className={cn(
                "inline-flex size-4 items-center justify-center rounded-full border text-[10px]",
                rule.ok ? "border-white bg-white text-black" : "border-line-strong",
              )}
            >
              {rule.ok ? "✓" : ""}
            </span>
            {rule.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
