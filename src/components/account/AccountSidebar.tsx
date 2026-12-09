"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export const accountNav: { href: string; label: string; exact?: boolean }[] = [
  { href: "/account", label: "Dashboard", exact: true },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/wishlist", label: "Wishlist" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/account/profile", label: "Profile" },
  { href: "/account/password", label: "Password" },
  { href: "/account/logout", label: "Log out" },
];

export function AccountSidebar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Account"
      className="flex w-max min-w-full gap-1 lg:w-auto lg:min-w-0 lg:flex-col"
    >
      {accountNav.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "nfr-label inline-flex min-h-11 shrink-0 items-center whitespace-nowrap px-3 py-2.5 text-fg-3 transition-colors hover:text-fg-1",
              active && "border border-fg-1 text-fg-1 shadow-[var(--glow-outline)]",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
