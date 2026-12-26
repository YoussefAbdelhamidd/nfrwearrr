"use client";

import Image from "next/image";
import Link from "next/link";
import { buildShopMenuLinks, shopMegaLinks } from "@/data/navigation";
import type { ShopCategoryLink } from "@/lib/shop-categories";
import { cn } from "@/lib/cn";

type Props = {
  open: boolean;
  onNavigate?: () => void;
  categories?: ShopCategoryLink[];
};

export function ShopMegaMenu({ open, onNavigate, categories = [] }: Props) {
  const shopLinks = buildShopMenuLinks(categories);
  return (
    <div
      className={cn(
        "absolute left-0 right-0 top-full border-b border-line bg-ink-1000 transition-[opacity,visibility] duration-[var(--dur-base)] ease-[var(--ease)]",
        open
          ? "visible opacity-100"
          : "invisible pointer-events-none opacity-0",
      )}
      role="region"
      aria-label="Shop menu"
      aria-hidden={!open}
    >
      <div className="mx-auto grid max-w-[var(--content-max)] gap-10 px-[var(--gutter)] py-10 lg:grid-cols-[0.9fr_0.9fr_1.4fr] lg:gap-12 lg:py-12">
        <div>
          <p className="nfr-label text-fg-3">Shop</p>
          <ul className="mt-5 space-y-3">
            {shopLinks.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className="text-[14px] text-fg-1 transition-colors hover:text-fg-2"
                  tabIndex={open ? 0 : -1}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="nfr-label text-fg-3">Collections</p>
          <ul className="mt-5 space-y-3">
            {shopMegaLinks.collections.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className="text-[14px] text-fg-1 transition-colors hover:text-fg-2"
                  tabIndex={open ? 0 : -1}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {shopMegaLinks.features.map((feature) => (
            <Link
              key={feature.label}
              href={feature.href}
              onClick={onNavigate}
              className="group block"
              tabIndex={open ? 0 : -1}
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-ink-900">
                <Image
                  src={feature.image}
                  alt=""
                  fill
                  className="object-cover transition-transform duration-[var(--dur-base)] group-hover:scale-[1.03]"
                  sizes="240px"
                />
              </div>
              <p className="nfr-label mt-3 text-fg-1">{feature.label}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
