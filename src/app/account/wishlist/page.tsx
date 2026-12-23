import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { listWishlist } from "@/app/actions/wishlist";
import { AccountShell } from "@/components/account/AccountShell";
import { WishlistClient } from "@/components/account/WishlistClient";
import { AccountSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Saved NFR pieces.",
};

export default function AccountWishlistPage() {
  return (
    <Suspense fallback={<AccountSkeleton variant="grid" />}>
      <WishlistPage />
    </Suspense>
  );
}

async function WishlistPage() {
  await connection();
  const items = await listWishlist();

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
