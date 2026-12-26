"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buildShopMenuLinks, mobileSecondaryNav, primaryNav, shopMegaLinks } from "@/data/navigation";
import type { ShopCategoryLink } from "@/lib/shop-categories";
import { BrandMark } from "@/components/ui/BrandMark";
import { Icon } from "@/components/ui/Icon";
import { useCart } from "@/components/cart/CartProvider";
import type { AuthUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { LanguageToggle } from "./LanguageToggle";

type Props = {
  open: boolean;
  onClose: () => void;
  user: AuthUser | null;
  categories?: ShopCategoryLink[];
};

export function MobileDrawer({ open, onClose, user, categories = [] }: Props) {
  const shopLinks = buildShopMenuLinks(categories);
  const pathname = usePathname();
  const { openSearch } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [panel, setPanel] = useState<"root" | "shop" | "collections">("root");

  useEffect(() => {
    if (!open) {
      setPanel("root");
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (panel !== "root") setPanel("root");
        else onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, panel]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[var(--z-drawer)] lg:hidden",
        open ? "pointer-events-auto" : "pointer-events-none",
      )}
      aria-hidden={!open}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={cn(
          "absolute inset-0 flex flex-col bg-ink-1000 transition-opacity duration-[var(--dur-drawer)] ease-[var(--ease)]",
          open ? "opacity-100" : "opacity-0",
        )}
      >
        <div className="relative z-10 flex h-16 items-center justify-between border-b border-line px-4">
          <BrandMark height={44} href={null} />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center text-fg-1 focus-ring"
            aria-label="Close menu"
            tabIndex={open ? 0 : -1}
          >
            <Icon name="close" />
          </button>
        </div>

        {/* Language switch (EN / AR) — near the top of the mobile menu for easy tapping. */}
        <div className="relative z-10 mx-4 mt-4">
          <LanguageToggle variant="menu" tabIndex={open ? 0 : -1} />
        </div>

        {panel === "root" ? (
          <>
            <button
              type="button"
              className="relative z-10 mx-4 mt-3 flex min-h-12 items-center justify-between border border-line-strong px-4 text-start text-sm text-fg-3 focus-ring"
              onClick={() => {
                onClose();
                openSearch();
              }}
              tabIndex={open ? 0 : -1}
            >
              Search NFR
              <Icon name="search" size={18} className="text-fg-1" />
            </button>

            <nav className="relative z-10 mt-4 flex-1 overflow-y-auto">
              {primaryNav.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                const hasSub =
                  ("mega" in item && item.mega === "shop") || item.href === "/collections";

                if (hasSub) {
                  return (
                    <button
                      key={item.href}
                      type="button"
                      className={cn(
                        "flex min-h-[64px] w-full items-center justify-between border-b border-line px-5 font-display text-[36px] leading-none text-fg-1",
                        active && "text-glow",
                      )}
                      onClick={() =>
                        setPanel(item.href === "/collections" ? "collections" : "shop")
                      }
                      tabIndex={open ? 0 : -1}
                    >
                      {item.label}
                      <Icon name="chevron-right" size={20} />
                    </button>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex min-h-[64px] items-center border-b border-line px-5 font-display text-[36px] leading-none text-fg-1",
                      active && "text-glow",
                    )}
                    tabIndex={open ? 0 : -1}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="mt-8 space-y-4 px-5 pb-8">
                {mobileSecondaryNav.map((item) => (
                  <Link
                    key={item.href + item.label}
                    href={
                      item.label === "ACCOUNT" && user
                        ? user.role === "admin"
                          ? "/admin"
                          : "/account"
                        : item.href
                    }
                    onClick={onClose}
                    className="nfr-label block text-fg-2 transition-colors hover:text-fg-1"
                    tabIndex={open ? 0 : -1}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </nav>
          </>
        ) : (
          <div className="relative z-10 flex flex-1 flex-col overflow-y-auto">
            <button
              type="button"
              className="flex min-h-14 items-center gap-2 border-b border-line px-5 nfr-label text-fg-2 focus-ring"
              onClick={() => setPanel("root")}
              tabIndex={open ? 0 : -1}
            >
              <Icon name="chevron-left" size={16} />
              Back
            </button>
            <p className="px-5 pt-6 font-display text-[36px] text-glow">
              {panel === "shop" ? "SHOP" : "COLLECTIONS"}
            </p>
            <ul className="mt-4">
              {(panel === "shop" ? shopLinks : shopMegaLinks.collections).map(
                (item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className="flex min-h-14 items-center border-b border-line px-5 text-[15px] text-fg-1"
                      tabIndex={open ? 0 : -1}
                    >
                      {item.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </div>
        )}

        <div className="relative z-10 flex items-center justify-between border-t border-line px-5 py-5">
          <p className="nfr-label text-fg-3">
            <a href="https://instagram.com" className="hover:text-fg-1">
              Instagram
            </a>
            <span className="mx-2">·</span>
            <a href="https://tiktok.com" className="hover:text-fg-1">
              TikTok
            </a>
          </p>
          {/* Language/currency switcher hidden: English + EGP only (design decision). */}
        </div>
      </div>
    </div>
  );
}
