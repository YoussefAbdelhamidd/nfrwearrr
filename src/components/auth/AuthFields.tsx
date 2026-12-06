"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export function AuthField({
  label,
  name,
  type = "text",
  autoComplete,
  required,
  error,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  error?: string;
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <label className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-gold">
        {label} {required ? <span className="text-error">*</span> : null}
      </label>
      <div className="relative">
        <input
          name={name}
          type={isPassword && show ? "text" : type}
          autoComplete={autoComplete}
          required={required}
          className={cn(
            "min-h-12 w-full border bg-surface px-3 outline-none focus:border-gold",
            isPassword && "pr-12",
            error ? "border-error" : "border-border",
          )}
          aria-invalid={Boolean(error)}
        />
        {isPassword ? (
          <button
            type="button"
            className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-gold"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => setShow((v) => !v)}
          >
            <Icon name={show ? "eye-off" : "eye"} size={18} />
          </button>
        ) : null}
      </div>
      {error ? <p className="mt-1 text-xs text-error">{error}</p> : null}
    </div>
  );
}
