"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthField, PasswordRules } from "@/components/auth/AuthFields";
import { Button } from "@/components/ui/Button";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const ready = useMemo(() => {
    return (
      password.length >= 8 &&
      /\d/.test(password) &&
      /[^A-Za-z0-9]/.test(password) &&
      password === confirm
    );
  }, [confirm, password]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (password.length < 8) next.password = "Use at least 8 characters";
    if (password !== confirm) next.confirm = "Passwords don't match";
    setErrors(next);
    if (Object.keys(next).length || !ready) return;
    setPending(true);
    await new Promise((r) => setTimeout(r, 500));
    router.push("/reset-success");
  }

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Set a new password"
      footer={
        <p className="text-sm text-fg-3">
          Link expired?{" "}
          <Link href="/forgot-password" className="text-fg-1 underline underline-offset-4">
            Request a new link
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <div>
          <AuthField
            label="New password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            error={errors.password}
            value={password}
            onChange={setPassword}
          />
          <PasswordRules password={password} />
        </div>
        <AuthField
          label="Confirm password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          error={errors.confirm}
          value={confirm}
          onChange={setConfirm}
        />
        <Button
          type="submit"
          variant="primary"
          className="w-full"
          loading={pending}
          disabled={pending || !ready}
        >
          {pending ? "Saving…" : "Update password"}
        </Button>
        <p className="text-[12px] text-fg-3">
          Button stays disabled until every rule passes and both fields match.
        </p>
      </form>
    </AuthShell>
  );
}
