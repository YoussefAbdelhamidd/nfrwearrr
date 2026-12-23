"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { resendEmailCode, verifyEmailCode } from "@/app/actions/auth";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export default function VerifyPage() {
  const router = useRouter();
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [seconds, setSeconds] = useState(42);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [seconds]);

  const code = digits.join("");
  const ready = code.length === 6;

  function setDigit(index: number, value: string) {
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < 5) inputs.current[index + 1]?.focus();
  }

  async function onVerify() {
    setBusy(true);
    setMessage(null);
    const result = await verifyEmailCode(code);
    setBusy(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setDone(true);
    router.push("/account");
  }

  async function onResend() {
    setBusy(true);
    setMessage(null);
    const result = await resendEmailCode();
    setBusy(false);
    setMessage(result.message);
    if (result.ok) setSeconds(42);
  }

  return (
    <AuthShell
      eyebrow="Verify"
      title="Verify your email"
      description="We sent a 6-digit code to your inbox. Enter it below to activate your account."
      footer={
        <p className="text-sm text-fg-3">
          Wrong account?{" "}
          <Link href="/signup" className="text-fg-1 underline underline-offset-4">
            Change email
          </Link>
        </p>
      }
    >
      <div className="mb-6 inline-flex items-center gap-2 border border-line px-3 py-2">
        <Icon name="mail" size={16} />
        <span className="nfr-label text-fg-2">Check your inbox</span>
      </div>

      <div className="flex justify-between gap-2">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputs.current[index] = el;
            }}
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => setDigit(index, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digits[index] && index > 0) {
                inputs.current[index - 1]?.focus();
              }
            }}
            className={cn(
              "size-12 border bg-ink-1000 text-center text-lg text-fg-1 outline-none focus-visible:shadow-[var(--focus-ring)] md:size-14",
              digit ? "border-fg-1" : "border-line-strong",
            )}
            aria-label={`Digit ${index + 1}`}
          />
        ))}
      </div>

      <Button
        type="button"
        className="mt-8 w-full"
        loading={busy}
        disabled={!ready || done || busy}
        onClick={() => void onVerify()}
      >
        {busy ? "Verifying…" : done ? "Verified" : "Verify"}
      </Button>

      {message ? (
        <p className="mt-4 text-sm text-fg-1" role="status">
          {message}
        </p>
      ) : null}

      {done ? (
        <p className="mt-4 text-sm text-fg-2" role="status">
          You’re in.{" "}
          <Link href="/account" className="underline underline-offset-4">
            Continue to account
          </Link>
        </p>
      ) : (
        <p className="mt-4 text-sm text-fg-3">
          Didn’t get it?{" "}
          {seconds > 0 ? (
            <span>Resend in 0:{String(seconds).padStart(2, "0")}</span>
          ) : (
            <button
              type="button"
              className="text-fg-1 underline underline-offset-4 disabled:opacity-50"
              disabled={busy}
              onClick={() => void onResend()}
            >
              Resend code
            </button>
          )}
        </p>
      )}
    </AuthShell>
  );
}
