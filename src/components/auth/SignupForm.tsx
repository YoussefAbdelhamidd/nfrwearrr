"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signUp } from "@/app/actions/auth";
import { emptyAuthState } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { AuthField, PasswordRules } from "@/components/auth/AuthFields";
import { Button } from "@/components/ui/Button";

export function SignupForm() {
  const [state, action, pending] = useActionState(signUp, emptyAuthState);
  const [password, setPassword] = useState("");
  const { lang } = useI18n();
  const isAr = lang === "ar";

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <AuthField
          label={isAr ? "الاسم الأول" : "First name"}
          name="first_name"
          autoComplete="given-name"
          required
          error={state.fieldErrors.first_name}
        />
        <AuthField
          label={isAr ? "اسم العائلة" : "Last name"}
          name="last_name"
          autoComplete="family-name"
          error={state.fieldErrors.last_name}
        />
      </div>
      <AuthField
        label={isAr ? "رقم الموبايل" : "Phone number"}
        name="phone"
        type="tel"
        autoComplete="tel"
        required
        error={state.fieldErrors.phone}
        placeholder="010 1234 5678"
      />
      <div>
        <AuthField
          label={isAr ? "كلمة المرور" : "Password"}
          name="password"
          type="password"
          autoComplete="new-password"
          required
          error={state.fieldErrors.password}
          value={password}
          onChange={setPassword}
        />
        <PasswordRules password={password} />
      </div>
      <AuthField
        label={isAr ? "تأكيد كلمة المرور" : "Confirm password"}
        name="password_confirmation"
        type="password"
        autoComplete="new-password"
        required
        error={state.fieldErrors.password_confirmation}
      />

      <label className="flex min-h-11 items-start gap-3 text-sm text-fg-2">
        <input
          type="checkbox"
          name="terms"
          required
          className="mt-1 size-4 appearance-none border border-line-strong checked:border-fg-1 checked:bg-fg-1"
        />
        <span>
          {isAr ? (
            <>
              أوافق على{" "}
              <Link href="/terms" className="text-fg-1 underline-offset-2 hover:underline">
                الشروط والأحكام
              </Link>{" "}
              و{" "}
              <Link href="/privacy" className="text-fg-1 underline-offset-2 hover:underline">
                سياسة الخصوصية
              </Link>
              .
            </>
          ) : (
            <>
              I agree to the{" "}
              <Link href="/terms" className="text-fg-1 underline-offset-2 hover:underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-fg-1 underline-offset-2 hover:underline">
                Privacy Policy
              </Link>
              .
            </>
          )}
        </span>
      </label>
      {state.fieldErrors.terms ? (
        <p className="nfr-label text-fg-1">{state.fieldErrors.terms}</p>
      ) : null}
      {state.message ? (
        <p className="border border-fg-1 px-3 py-2 text-sm text-fg-1" role="alert">
          {state.message}
        </p>
      ) : null}

      <Button
        type="submit"
        variant="primary"
        className="w-full"
        loading={pending}
        disabled={pending}
      >
        {pending
          ? isAr
            ? "جاري إنشاء الحساب…"
            : "Creating…"
          : isAr
            ? "إنشاء حساب"
            : "Create account"}
      </Button>

      <p className="text-[12px] text-fg-3">
        {isAr
          ? "سجّل برقم موبايلك وكلمة المرور فقط — لا حاجة لبريد إلكتروني."
          : "Sign up with your phone number and password — no email required."}
      </p>
    </form>
  );
}
