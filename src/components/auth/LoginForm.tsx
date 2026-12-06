"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthField } from "@/components/auth/AuthFields";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export function LoginForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "pending" | "done">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const next: Record<string, string> = {};
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = "Enter a valid email";
    }
    if (!password) next.password = "Password is required";
    setErrors(next);
    if (Object.keys(next).length) return;
    setStatus("pending");
    await new Promise((r) => setTimeout(r, 600));
    setStatus("done");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <AuthField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        error={errors.email}
      />
      <AuthField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={errors.password}
      />
      <div className="flex items-center justify-between gap-4 text-sm">
        <label className="inline-flex min-h-11 items-center gap-2 text-muted">
          <input type="checkbox" name="remember" className="accent-[#c5a369]" />
          Remember me
        </label>
        <Link href="/forgot-password" className="text-gold hover:text-gold-light">
          Forgot password?
        </Link>
      </div>
      <Button type="submit" variant="filled" className="w-full" disabled={status === "pending"}>
        {status === "pending" ? "SIGNING IN…" : "SIGN IN"}
        <Icon name="arrow-right" size={16} />
      </Button>
      {status === "done" ? (
        <p className="text-sm text-muted" role="status">
          No auth backend is configured yet. Form validation succeeded.
        </p>
      ) : null}
    </form>
  );
}
