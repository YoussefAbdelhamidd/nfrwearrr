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

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email");
      return;
    }
    setError("");
    setPending(true);
    await new Promise((r) => setTimeout(r, 500));
    setPending(false);
    setDone(true);
  }

  return (
    <AuthShell
      title="RESET PASSWORD"
      description="Enter your email and we’ll send a reset link if an account exists."
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <AuthField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          error={error}
        />
        <Button type="submit" variant="filled" className="w-full" disabled={pending}>
          {pending ? "SENDING…" : "SEND RESET LINK"}
          <Icon name="arrow-right" size={16} />
        </Button>
      </form>
      {done ? (
        <p className="mt-4 text-sm text-muted" role="status">
          If an account exists for that email, a reset link would be sent. (No email
          provider configured yet.)
        </p>
      ) : null}
      <p className="mt-6 text-sm text-muted">
        <Link href="/login" className="text-gold underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
