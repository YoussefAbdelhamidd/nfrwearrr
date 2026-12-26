"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { primaryNav } from "@/data/navigation";
import { BrandMark } from "@/components/ui/BrandMark";
import { Icon } from "@/components/ui/Icon";
import { useCart } from "@/components/cart/CartProvider";
import type { AuthUser } from "@/lib/auth";
import type { ShopCategoryLink } from "@/lib/shop-categories";
import { cn } from "@/lib/cn";
import { isAuthRoute } from "@/lib/chrome";
import { AnnouncementBar } from "./AnnouncementBar";
import { LanguageToggle } from "./LanguageToggle";
import { MobileDrawer } from "./MobileDrawer";
import { ShopMegaMenu } from "./ShopMegaMenu";

export function Header({
  user = null,
  categories = [],
}: {
  user?: AuthUser | null;
  /** Categories that have at least one product in the live catalog. */
  categories?: ShopCategoryLink[];
}) {
  const pathname = usePathname();
  const { count, openCart, openSearch } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const shopTimer = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  function openShop() {
    if (shopTimer.current) window.clearTimeout(shopTimer.current);
    setShopOpen(true);
  }

  function closeShopSoon() {
    if (shopTimer.current) window.clearTimeout(shopTimer.current);
    shopTimer.current = window.setTimeout(() => setShopOpen(false), 120);
  }

  useEffect(() => {
    setShopOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!shopOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShopOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shopOpen]);

  const accountHref = user ? (user.role === "admin" ? "/admin" : "/account") : "/login";

  return (
    <>
      {isAuthRoute(pathname) ? null : <AnnouncementBar />}
      <header
        ref={headerRef}
        className="sticky top-0 z-[var(--z-header)] border-b border-line bg-ink-1000/95 backdrop-blur-sm"
        onMouseLeave={closeShopSoon}
      >
        {/* Desktop */}
        <div className="relative mx-auto hidden h-[72px] max-w-[var(--content-max)] items-center justify-between px-[var(--gutter)] lg:flex">
          <BrandMark height={58} />

          <nav className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-8 xl:gap-10" aria-label="Primary">
            {primaryNav.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              const isShop = "mega" in item && item.mega === "shop";

              if (isShop) {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={openShop}
                    onFocus={openShop}
                  >
                    <Link
                      href={item.href}
                      className={cn(
                        "relative nfr-label py-2 text-fg-2 transition-colors hover:text-fg-1",
                        (active || shopOpen) && "text-fg-1",
                      )}
                      aria-expanded={shopOpen}
                      aria-haspopup="true"
                      onClick={() => setShopOpen((v) => !v)}
                    >
                      {item.label}
                      {(active || shopOpen) ? (
                        <span className="absolute -bottom-1 left-0 right-0 h-px bg-fg-1 shadow-[var(--glow-sm)]" />
                      ) : null}
                    </Link>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative nfr-label py-2 text-fg-2 transition-colors hover:text-fg-1",
                    active && "text-fg-1",
                  )}
                  onMouseEnter={closeShopSoon}
                >
                  {item.label}
                  {active ? (
                    <span className="absolute -bottom-1 left-0 right-0 h-px bg-fg-1 shadow-[var(--glow-sm)]" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1">
            <LanguageToggle className="me-2" />
            <button
              type="button"
              onClick={openSearch}
              className="flex h-11 w-11 items-center justify-center text-fg-1 transition-opacity hover:opacity-70 focus-ring"
              aria-label="Search"
            >
              <Icon name="search" />
            </button>
            <Link
              href={accountHref}
              className="flex h-11 w-11 items-center justify-center text-fg-1 transition-opacity hover:opacity-70 focus-ring"
              aria-label={user ? "Account" : "Sign in"}
            >
              <Icon name="account" />
            </Link>
            <button
              type="button"
              onClick={openCart}
              className="relative flex h-11 w-11 items-center justify-center text-fg-1 transition-opacity hover:opacity-70 focus-ring"
              aria-label={`Shopping bag, ${count} items`}
            >
              <Icon name="bag" />
              <span className="absolute end-0 top-2 text-[10px] font-semibold text-fg-1">
                ({count})
              </span>
            </button>
          </div>
        </div>

        {/* Mobile — menu | centered mark | search · account · bag */}
        <div className="relative mx-auto flex h-16 max-w-[var(--content-max)] items-center justify-between px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="relative z-10 flex h-11 w-11 items-center justify-center text-fg-1 focus-ring"
            aria-label="Open menu"
          >
            <Icon name="menu" />
          </button>

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="pointer-events-auto">
              <BrandMark height={50} />
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-0.5">
            <button
              type="button"
              onClick={openSearch}
              className="flex h-11 w-11 items-center justify-center text-fg-1 focus-ring"
              aria-label="Search"
            >
              <Icon name="search" />
            </button>
            <Link
              href={accountHref}
              className="flex h-11 w-11 items-center justify-center text-fg-1 focus-ring"
              aria-label={user ? "Account" : "Sign in"}
            >
              <Icon name="account" />
            </Link>
            <button
              type="button"
              onClick={openCart}
              className="relative flex h-11 w-11 items-center justify-center text-fg-1 focus-ring"
              aria-label={`Shopping bag, ${count} items`}
            >
              <Icon name="bag" />
              <span className="absolute end-0 top-2 text-[10px] font-semibold text-fg-1">
                ({count})
              </span>
            </button>
          </div>
        </div>

        <div className="hidden lg:block" onMouseEnter={openShop}>
          <ShopMegaMenu open={shopOpen} onNavigate={() => setShopOpen(false)} categories={categories} />
        </div>
      </header>

      {shopOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-[45] hidden bg-black/50 lg:block"
          aria-label="Close shop menu"
          onClick={() => setShopOpen(false)}
        />
      ) : null}

      <MobileDrawer open={menuOpen} onClose={() => setMenuOpen(false)} user={user} categories={categories} />
    </>
  );
}
