"use client";

import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import type { AuthUser } from "@/lib/auth";

export function AccountNav({ user, compact = false }: { user: AuthUser | null; compact?: boolean }) {
  if (!user) {
    return (
      <div className={compact ? "flex flex-col" : "hidden items-center gap-3 lg:flex"}>
        <Link href="/login" className={compact ? "flex min-h-14 items-center px-6 font-display text-[28px] text-gold" : "text-[11px] uppercase tracking-[0.14em] text-gold"}>
          Sign in
        </Link>
        <Link href="/signup" className={compact ? "flex min-h-14 items-center px-6 font-display text-[28px] text-gold" : "text-[11px] uppercase tracking-[0.14em] text-gold"}>
          Sign up
        </Link>
      </div>
    );
  }

  const label = user.name || user.phone || user.email || "Account";
  return (
    <div className={compact ? "flex flex-col" : "hidden items-center gap-3 lg:flex"}>
      <span className={compact ? "px-6 pt-4 text-sm text-muted" : "max-w-32 truncate text-[11px] uppercase tracking-[0.12em] text-muted"}>
        {label}
      </span>
      {user.role === "admin" ? (
        <Link href="/admin" className={compact ? "flex min-h-14 items-center px-6 font-display text-[28px] text-gold" : "text-[11px] uppercase tracking-[0.14em] text-gold"}>
          Admin
        </Link>
      ) : null}
      <form action={signOut}>
        <button type="submit" className={compact ? "flex min-h-14 items-center px-6 font-display text-[28px] text-gold" : "text-[11px] uppercase tracking-[0.14em] text-gold"}>
          Sign out
        </button>
      </form>
    </div>
  );
}
