"use client";

import { useActionState } from "react";
import { signIn } from "@/app/actions/auth";
import { emptyAuthState } from "@/lib/auth";
import { AuthField } from "@/components/auth/AuthFields";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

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
    <form action={action} className="space-y-4">
      <input type="hidden" name="mode" value={mode} />
      {next ? <input type="hidden" name="next" value={next} /> : null}
      {admin ? (
        <AuthField label="Email" name="email" type="email" autoComplete="email" required error={state.fieldErrors.email} />
      ) : (
        <AuthField label="Phone" name="phone" type="tel" autoComplete="tel" required error={state.fieldErrors.phone} />
      )}
      <AuthField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={state.fieldErrors.password}
      />
      {state.message ? (
        <p className="text-sm text-error" role="alert">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" variant="filled" className="w-full" disabled={pending}>
        {pending ? "SIGNING IN…" : "SIGN IN"}
        <Icon name="arrow-right" size={16} />
      </Button>
    </form>
  );
}
