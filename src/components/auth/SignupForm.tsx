"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthField } from "@/components/auth/AuthFields";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export function SignupForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "pending" | "done">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirm") ?? "");
    const terms = data.get("terms") === "on";
    const next: Record<string, string> = {};

    if (!name) next.name = "Full name is required";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = "Enter a valid email";
    }
    if (password.length < 8) {
      next.password = "Use at least 8 characters";
    }
    if (password !== confirm) next.confirm = "Passwords do not match";
    if (!terms) next.terms = "Accept Terms & Privacy to continue";

    setErrors(next);
    if (Object.keys(next).length) return;
    setStatus("pending");
    await new Promise((r) => setTimeout(r, 600));
    setStatus("done");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <AuthField label="Full name" name="name" autoComplete="name" required error={errors.name} />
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
        autoComplete="new-password"
        required
        error={errors.password}
      />
      <AuthField
        label="Confirm password"
        name="confirm"
        type="password"
        autoComplete="new-password"
        required
        error={errors.confirm}
      />
      <label className="flex min-h-11 items-start gap-3 text-sm text-muted">
        <input type="checkbox" name="terms" className="mt-1 accent-[#c5a369]" />
        <span>
          I agree to the{" "}
          <Link href="/terms" className="text-gold underline-offset-2 hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-gold underline-offset-2 hover:underline">
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      {errors.terms ? <p className="text-xs text-error">{errors.terms}</p> : null}
      <p className="text-xs text-muted">Password must be at least 8 characters.</p>
      <Button type="submit" variant="filled" className="w-full" disabled={status === "pending"}>
        {status === "pending" ? "CREATING…" : "CREATE ACCOUNT"}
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
