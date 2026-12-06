"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { primaryNav } from "@/data/navigation";
import { Icon } from "@/components/ui/Icon";
import { useCart } from "@/components/cart/CartProvider";
import { MobileDrawer } from "./MobileDrawer";
import { cn } from "@/lib/cn";

export function Header() {
  const pathname = usePathname();
  const { count, openCart, openSearch } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 lg:h-[72px] lg:px-16">
          <Link
            href="/"
            className="font-display text-[28px] leading-none tracking-[0.08em] text-gold md:text-[32px]"
            aria-label="NFR home"
          >
            NFR
          </Link>

          <nav
            className="hidden items-center gap-8 xl:gap-10 lg:flex"
            aria-label="Primary"
          >
            {primaryNav.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative text-[13px] uppercase tracking-[0.15em] text-gold transition-colors hover:text-gold-light",
                    active && "text-gold-light",
                  )}
                >
                  {item.label}
                  {active ? (
                    <span className="absolute -bottom-2 left-0 right-0 h-px bg-gold-light" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 md:gap-2">
            <button
              type="button"
              onClick={openSearch}
              className="hidden h-11 w-11 items-center justify-center text-gold transition-colors hover:text-gold-light lg:flex"
              aria-label="Search"
            >
              <Icon name="search" />
            </button>
            <Link
              href="/login"
              className="hidden h-11 w-11 items-center justify-center text-gold transition-colors hover:text-gold-light lg:flex"
              aria-label="Account"
            >
              <Icon name="account" />
            </Link>
            <button
              type="button"
              onClick={openCart}
              className="relative flex h-11 w-11 items-center justify-center text-gold transition-colors hover:text-gold-light"
              aria-label={`Shopping bag, ${count} items`}
            >
              <Icon name="bag" />
              <span className="absolute right-0 top-2 text-[10px] text-gold">
                ({count})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-11 w-11 items-center justify-center text-gold lg:hidden"
              aria-label="Open menu"
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>
      <MobileDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
