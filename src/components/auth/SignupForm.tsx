"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp } from "@/app/actions/auth";
import { emptyAuthState } from "@/lib/auth";
import { AuthField } from "@/components/auth/AuthFields";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export function SignupForm() {
  const [state, action, pending] = useActionState(signUp, emptyAuthState);

  return (
    <form action={action} className="space-y-4">
      <AuthField label="Name" name="name" autoComplete="name" error={state.fieldErrors.name} />
      <AuthField label="Phone" name="phone" type="tel" autoComplete="tel" required error={state.fieldErrors.phone} />
      <AuthField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        error={state.fieldErrors.password}
      />
      <AuthField
        label="Confirm password"
        name="password_confirmation"
        type="password"
        autoComplete="new-password"
        required
        error={state.fieldErrors.password_confirmation}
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
      {state.fieldErrors.terms ? <p className="text-xs text-error">{state.fieldErrors.terms}</p> : null}
      {state.message ? (
        <p className="text-sm text-error" role="alert">
          {state.message}
        </p>
      ) : null}
      <p className="text-xs text-muted">Password must be at least 8 characters. Phone is your sign-in id.</p>
      <Button type="submit" variant="filled" className="w-full" disabled={pending}>
        {pending ? "CREATING…" : "CREATE ACCOUNT"}
        <Icon name="arrow-right" size={16} />
      </Button>
    </form>
  );
}
