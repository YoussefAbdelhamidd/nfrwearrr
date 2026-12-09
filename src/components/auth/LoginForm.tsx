"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "@/app/actions/auth";
import { emptyAuthState } from "@/lib/auth";
import { AuthDivider, AuthSocialButtons } from "@/components/auth/AuthShell";
import { AuthField } from "@/components/auth/AuthFields";
import { Button } from "@/components/ui/Button";

export function LoginForm({
  mode = "user",
  next,
}: {
  mode?: "user" | "admin";
  next?: string;
}) {
  const [state, action, pending] = useActionState(signIn, emptyAuthState);
  const admin = mode === "admin";

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="mode" value={mode} />
      {next ? <input type="hidden" name="next" value={next} /> : null}

      {admin ? (
        <AuthField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          error={state.fieldErrors.email}
        />
      ) : (
        <>
          <AuthField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            error={state.fieldErrors.email}
            placeholder="ahmed@email.com"
          />
          <AuthField
            label="Phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            error={state.fieldErrors.phone}
            placeholder="+20…"
          />
          <p className="text-[12px] text-fg-3">
            Use email or phone — whichever is on your account.
          </p>
        </>
      )}

      <AuthField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={state.fieldErrors.password}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm text-fg-2">
          <input
            type="checkbox"
            name="remember"
            defaultChecked
            className="size-4 appearance-none border border-line-strong checked:border-fg-1 checked:bg-fg-1"
          />
          Keep me logged in
        </label>
        {!admin ? (
          <Link href="/forgot-password" className="nfr-label text-fg-1 underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        ) : null}
      </div>

      {state.message ? (
        <p className="border border-fg-1 px-3 py-2 text-sm text-fg-1" role="alert">
          {state.message}
        </p>
      ) : null}

      <Button type="submit" variant="primary" className="w-full" loading={pending} disabled={pending}>
        {pending ? "Signing in…" : "Log in"}
      </Button>

      {!admin ? (
        <>
          <AuthDivider />
          <AuthSocialButtons />
        </>
      ) : null}
    </form>
  );
}
