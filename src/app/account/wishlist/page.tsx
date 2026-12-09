import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { AccountShell } from "@/components/account/AccountShell";
import { WishlistClient } from "@/components/account/WishlistClient";
import { wishlistSeeds } from "@/data/account";
import { getProducts } from "@/lib/catalog-data";
import type { Product } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Saved NFR pieces.",
};

function pickWishlist(products: Product[]) {
  const used = new Set<string>();
  const items: { product: Product; status: "ok" | "sold_out" | "low_stock" }[] = [];

  for (const seed of wishlistSeeds) {
    const match = products.find(
      (p) =>
        !used.has(p.id) &&
        (p.slug.includes(seed.slug) || p.name.toLowerCase().includes(seed.slug)),
    );
    if (!match) continue;
    used.add(match.id);
    items.push({
      product: match,
      status: seed.forceStatus ?? "ok",
    });
  }

  if (items.length < 3) {
    for (const p of products) {
      if (items.length >= 3) break;
      if (used.has(p.id)) continue;
      used.add(p.id);
      items.push({ product: p, status: "ok" });
    }
  }

  return items;
}

export default function AccountWishlistPage() {
  return (
    <Suspense fallback={<p className="px-[var(--gutter)] py-16 text-sm text-fg-3">Loading…</p>}>
      <WishlistPage />
    </Suspense>
  );
}

async function WishlistPage() {
  await connection();
  const products = await getProducts().catch(() => []);
  const items = pickWishlist(products);

  return (
    <AccountShell
      title={`Wishlist (${items.length})`}
      crumbs={[
        { label: "Home", href: "/" },
        { label: "Account", href: "/account" },
        { label: "Wishlist" },
      ]}
    >
      <WishlistClient items={items} />
    </AccountShell>
  );
}
