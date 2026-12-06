"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthField } from "@/components/auth/AuthFields";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirm") ?? "");
    const next: Record<string, string> = {};
    if (password.length < 8) next.password = "Use at least 8 characters";
    if (password !== confirm) next.confirm = "Passwords do not match";
    setErrors(next);
    if (Object.keys(next).length) return;
    setPending(true);
    await new Promise((r) => setTimeout(r, 500));
    router.push("/reset-success");
  }

  return (
    <AuthShell
      title="SET A NEW PASSWORD"
      description="Choose a new password for your NFR account."
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <AuthField
          label="New password"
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
        <Button type="submit" variant="filled" className="w-full" disabled={pending}>
          {pending ? "SAVING…" : "RESET PASSWORD"}
          <Icon name="arrow-right" size={16} />
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Link expired?{" "}
        <Link
          href="/forgot-password"
          className="text-gold underline-offset-4 hover:underline"
        >
          Request a new link
        </Link>
      </p>
    </AuthShell>
  );
}
