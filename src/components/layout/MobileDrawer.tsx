"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { primaryNav } from "@/data/navigation";
import { Icon } from "@/components/ui/Icon";
import { useCart } from "@/components/cart/CartProvider";
import type { AuthUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { AccountNav } from "./AccountNav";

type Props = {
  open: boolean;
  onClose: () => void;
  user: AuthUser | null;
};

export function MobileDrawer({ open, onClose, user }: Props) {
  const { openSearch, openCart } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[70] lg:hidden",
        open ? "pointer-events-auto" : "pointer-events-none",
      )}
      aria-hidden={!open}
    >
      <button
        type="button"
        className={cn(
          "absolute inset-0 bg-black/80 transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0",
        )}
        aria-label="Close menu"
        onClick={onClose}
        tabIndex={open ? 0 : -1}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={cn(
          "absolute right-0 top-0 flex h-full w-[min(360px,92vw)] flex-col border-l border-border bg-[rgba(8,8,8,0.96)] transition-transform duration-300",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <span className="font-display text-2xl text-gold">NFR</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center text-gold"
            aria-label="Close menu"
          >
            <Icon name="close" />
          </button>
        </div>
        <nav className="flex flex-1 flex-col overflow-y-auto py-4">
          {primaryNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className="flex min-h-14 items-center border-b border-border/60 px-6 font-display text-[28px] text-gold"
            >
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            className="flex min-h-14 items-center border-b border-border/60 px-6 font-display text-[28px] text-gold"
            onClick={() => {
              onClose();
              openSearch();
            }}
          >
            SEARCH
          </button>
          <div onClick={onClose} className="border-b border-border/60">
            <AccountNav user={user} compact />
          </div>
          <button
            type="button"
            className="flex min-h-14 items-center px-6 font-display text-[28px] text-gold"
            onClick={() => {
              onClose();
              openCart();
            }}
          >
            BAG
          </button>
        </nav>
      </div>
    </div>
  );
}
