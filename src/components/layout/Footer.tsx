"use client";

import Link from "next/link";
import { useState } from "react";
import { buildFooterColumns } from "@/data/navigation";
import type { ShopCategoryLink } from "@/lib/shop-categories";
import { BrandMark } from "@/components/ui/BrandMark";
import { Icon } from "@/components/ui/Icon";
import { openCookiePreferences } from "@/components/popups/SitePopups";
import { NewsletterForm } from "./NewsletterForm";
import { cn } from "@/lib/cn";

function FooterLink({
  href,
  label,
  external,
}: {
  href: string;
  label: string;
  external?: boolean;
}) {
  if (href === "#cookie-settings") {
    return (
      <button
        type="button"
        onClick={() => openCookiePreferences()}
        className="text-sm text-fg-3 transition-colors hover:text-fg-1"
      >
        {label}
      </button>
    );
  }
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-fg-3 transition-colors hover:text-fg-1"
      >
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className="text-sm text-fg-3 transition-colors hover:text-fg-1">
      {label}
    </Link>
  );
}

export function Footer({ categories = [] }: { categories?: ShopCategoryLink[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const footerColumns = buildFooterColumns(categories);

  return (
    <footer className="relative mt-auto overflow-hidden border-t border-line">
      <div className="relative z-10 mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-8 pt-14 lg:pt-16">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1.6fr] lg:gap-16">
          <div className="max-w-md">
            <BrandMark height={92} href={null} className="mb-6" />
            <p className="nfr-label text-fg-1">Join the inner circle</p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-fg-3">
              Early access to drops, restocks and the journal. No noise.
            </p>
            <NewsletterForm className="mt-6" />
          </div>

          {/* Desktop columns */}
          <div className="hidden gap-8 sm:grid-cols-2 md:grid-cols-4 lg:grid">
            {footerColumns.map((col) => (
              <div key={col.id}>
                <p className="nfr-label text-fg-1">{col.title}</p>
                <ul className="mt-4 space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <FooterLink
                        href={link.href}
                        label={link.label}
                        external={"external" in link ? link.external : false}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Mobile accordion */}
          <div className="divide-y divide-line border-y border-line lg:hidden">
            {footerColumns.map((col) => {
              const open = openId === col.id;
              return (
                <div key={col.id}>
                  <button
                    type="button"
                    className="flex min-h-14 w-full items-center justify-between nfr-label text-fg-1 focus-ring"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : col.id)}
                  >
                    {col.title}
                    <Icon name={open ? "minus" : "plus"} size={16} />
                  </button>
                  {open ? (
                    <ul className="space-y-3 pb-5">
                      {col.links.map((link) => (
                        <li key={link.label}>
                          <FooterLink
                            href={link.href}
                            label={link.label}
                            external={"external" in link ? link.external : false}
                          />
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <div
          className={cn(
            "mt-12 flex flex-col gap-3 border-t border-line pt-5 text-[11px] uppercase tracking-[0.16em] text-fg-3 sm:flex-row sm:items-center sm:justify-between",
          )}
        >
          <p>NFR — Streetwear</p>
          <p>
            © 2026 NFR Wear · Instagram · TikTok · EGP
          </p>
        </div>
      </div>
    </footer>
  );
}
