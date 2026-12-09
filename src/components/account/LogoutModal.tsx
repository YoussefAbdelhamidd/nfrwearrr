"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { signOut } from "@/app/actions/auth";
import { Button } from "@/components/ui/Button";

export function LogoutModal({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const titleId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [allDevices, setAllDevices] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    cancelRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  function cancel() {
    router.push("/account");
  }

  function confirm() {
    startTransition(async () => {
      void allDevices;
      if (signedIn) {
        await signOut();
        return;
      }
      router.push("/");
    });
  }

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center px-4">
      <button
        type="button"
        className="absolute inset-0 bg-ink-1000/80"
        aria-label="Dismiss"
        onClick={cancel}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-md border border-fg-1 bg-ink-1000 p-8 shadow-[var(--glow-sm)]"
      >
        <h2 id={titleId} className="font-display text-[40px] leading-none text-glow">
          Log out?
        </h2>
        <p className="mt-4 text-sm text-fg-2">
          You&apos;ll need to log in again to see your orders and wishlist. Your bag stays on
          this device.
        </p>
        <label className="mt-6 flex items-center gap-3 text-sm text-fg-2">
          <input
            type="checkbox"
            checked={allDevices}
            onChange={(e) => setAllDevices(e.target.checked)}
            className="size-4 appearance-none border border-line-strong checked:border-fg-1 checked:bg-fg-1"
          />
          Log out of all devices
        </label>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button className="flex-1" onClick={confirm} loading={pending}>
            Log out
          </Button>
          <button
            ref={cancelRef}
            type="button"
            onClick={cancel}
            disabled={pending}
            className="inline-flex min-h-12 flex-1 items-center justify-center border border-fg-1/80 px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-fg-1 transition-[box-shadow] hover:shadow-[var(--glow-outline)] disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
