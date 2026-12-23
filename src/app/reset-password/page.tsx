"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { resetPasswordWithCode } from "@/app/actions/password";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthField, PasswordRules } from "@/components/auth/AuthFields";
import { Button } from "@/components/ui/Button";
import { AuthSkeleton } from "@/components/ui/Skeletons";

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const emailFromQuery = params.get("email") ?? "";
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [email, setEmail] = useState(emailFromQuery);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const ready = useMemo(() => {
    return (
      email.trim().length > 3 &&
      code.replace(/\D/g, "").length === 6 &&
      password.length >= 8 &&
      /\d/.test(password) &&
      /[^A-Za-z0-9]/.test(password) &&
      password === confirm
    );
  }, [code, confirm, email, password]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!email.trim()) next.email = "Email is required";
    if (code.replace(/\D/g, "").length !== 6) next.code = "Enter the 6-digit code";
    if (password.length < 8) next.password = "Use at least 8 characters";
    if (password !== confirm) next.confirm = "Passwords don't match";
    setErrors(next);
    setMessage(null);
    if (Object.keys(next).length || !ready) return;
    setPending(true);
    const result = await resetPasswordWithCode({
      email,
      code,
      password,
      passwordConfirmation: confirm,
    });
    setPending(false);
    if (!result.ok) {
      setMessage(result.message);
      if (result.fieldErrors) setErrors(result.fieldErrors);
      return;
    }
    router.push("/reset-success");
  }

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Set a new password"
      description="Enter the code from your email, then choose a new password."
      footer={
        <p className="text-sm text-fg-3">
          Code expired?{" "}
          <Link href="/forgot-password" className="text-fg-1 underline underline-offset-4">
            Request a new code
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <AuthField
          label="Email"
          name="email"
          type="email"
          value={email}
          onChange={setEmail}
          error={errors.email}
          required
        />
        <AuthField
          label="Reset code"
          name="code"
          inputMode="numeric"
          value={code}
          onChange={setCode}
          error={errors.code}
          placeholder="6-digit code"
          required
        />
        <div>
          <AuthField
            label="New password"
            name="password"
            type="password"
            value={password}
            onChange={setPassword}
            error={errors.password}
            required
          />
          <PasswordRules password={password} />
        </div>
        <AuthField
          label="Confirm password"
          name="password_confirmation"
          type="password"
          value={confirm}
          onChange={setConfirm}
          error={errors.confirm || errors.password_confirmation}
          required
        />
        {message ? (
          <p className="border border-fg-1 px-3 py-2 text-sm text-fg-1" role="alert">
            {message}
          </p>
        ) : null}
        <Button type="submit" variant="primary" className="w-full" loading={pending} disabled={pending || !ready}>
          {pending ? "Updating…" : "Update password"}
        </Button>
      </form>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
