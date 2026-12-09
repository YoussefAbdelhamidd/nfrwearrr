"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthField } from "@/components/auth/AuthFields";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export default function ForgotPasswordPage() {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);
  const [email, setEmail] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Enter a valid email");
      return;
    }
    setError("");
    setEmail(value);
    setPending(true);
    await new Promise((r) => setTimeout(r, 500));
    setPending(false);
    setDone(true);
  }

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Forgot password"
      description="Enter your email and we'll send a link to reset your password. The link expires in 30 minutes."
      footer={
        <Link href="/login" className="nfr-label text-fg-1 hover:text-fg-2">
          ← Back to log in
        </Link>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <AuthField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          error={error}
        />
        <Button type="submit" variant="primary" className="w-full" loading={pending} disabled={pending}>
          {pending ? "Sending…" : "Send reset link"}
        </Button>
      </form>
      {done ? (
        <div
          className="mt-6 flex gap-3 border border-line bg-ink-900 px-4 py-4 text-sm text-fg-2"
          role="status"
        >
          <Icon name="mail" className="mt-0.5 shrink-0 text-fg-1" />
          <p>
            Check your inbox — if an account exists for {email}, a reset link is on its
            way. (Email provider not configured yet.)
          </p>
        </div>
      ) : null}
    </AuthShell>
  );
}
