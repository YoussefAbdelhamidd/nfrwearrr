"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { requestPasswordReset } from "@/app/actions/password";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthField } from "@/components/auth/AuthFields";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Enter a valid email");
      return;
    }
    setError("");
    setPending(true);
    const result = await requestPasswordReset(value);
    setPending(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.push(`/reset-password?email=${encodeURIComponent(value)}`);
  }

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Forgot password"
      description="Enter your email and we’ll send a 6-digit code to reset your password. The code expires in 15 minutes."
      footer={
        <Link href="/login" className="nfr-label text-fg-1 hover:text-fg-2">
          ← Back to log in
        </Link>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <AuthField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          error={error}
          placeholder="you@email.com"
        />
        <Button type="submit" variant="primary" className="w-full" loading={pending} disabled={pending}>
          {pending ? "Sending…" : "Send reset code"}
        </Button>
        <p className="inline-flex items-center gap-2 text-[12px] text-fg-3">
          <Icon name="mail" size={14} />
          Check spam if it doesn’t arrive in a minute.
        </p>
      </form>
    </AuthShell>
  );
}
