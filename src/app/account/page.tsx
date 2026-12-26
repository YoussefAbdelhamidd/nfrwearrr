import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { AccountShell } from "@/components/account/AccountShell";
import { MemberPromoCard } from "@/components/account/MemberPromoCard";
import { OrderStatusBadge } from "@/components/account/OrderStatusBadge";
import { OrderTracker } from "@/components/account/OrderTracker";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { listAddresses } from "@/app/actions/addresses";
import { listAccountOrders } from "@/app/actions/orders";
import { listWishlist } from "@/app/actions/wishlist";
import { welcomeTitle } from "@/data/account";
import { getCurrentUser } from "@/lib/session";
import { AccountSkeleton } from "@/components/ui/Skeletons";
import { cn } from "@/lib/cn";
import { CUTOUT_BACKDROP_CLASS, getProductCardVisual } from "@/lib/product-thumbnails";

export const metadata: Metadata = {
  title: "Account",
  description: "Your NFR account dashboard.",
};

export default function AccountDashboardPage() {
  return (
    <Suspense fallback={<AccountSkeleton variant="cards" />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await connection();
  const user = await getCurrentUser();
  const [orders, addresses, wishlist] = await Promise.all([
    listAccountOrders(),
    listAddresses(),
    listWishlist(),
  ]);
  const latest = orders[0] ?? null;
  const address = addresses.find((a) => a.isDefault) ?? addresses[0] ?? null;
  const wish = wishlist.slice(0, 3);

  return (
    <AccountShell
      title={welcomeTitle(user?.name)}
      crumbs={[
        { label: "Home", href: "/" },
        { label: "Account" },
      ]}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <MemberPromoCard />
        <section className="border border-line p-5 lg:col-span-1">
          {latest ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="nfr-label text-fg-2">Latest order · #{latest.number}</p>
                <OrderStatusBadge status={latest.status} />
              </div>
              <div className="mt-6">
                <OrderTracker steps={latest.tracker} />
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Badge tone="outline" className="gap-1.5">
                  <Icon name="layers" size={11} />
                  {latest.paymentLabel}
                </Badge>
                <Button
                  href={`/account/orders/${latest.number}`}
                  variant="secondary"
                  className="min-h-10 px-4 text-[11px]"
                >
                  Track order →
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="nfr-label text-fg-2">Latest order</p>
              <p className="mt-4 text-sm text-fg-3">No orders yet.</p>
              <div className="mt-6">
                <Button href="/shop" variant="secondary" className="min-h-10 px-4 text-[11px]">
                  Shop the drop →
                </Button>
              </div>
            </>
          )}
        </section>

        <section className="border border-line p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="nfr-label text-fg-2">Wishlist · {wish.length} items</p>
            <Link
              href="/account/wishlist"
              className="nfr-label text-fg-1 underline-offset-4 hover:underline"
            >
              View wishlist →
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {wish.map((entry) => {
              const p = entry.product;
              const visual = getProductCardVisual(p);
              return (
                <Link
                  key={entry.id}
                  href={`/product/${p.slug}`}
                  className={cn("relative aspect-square overflow-hidden border border-line", visual?.cutout ? CUTOUT_BACKDROP_CLASS : "bg-ink-900")}
                >
                  {visual ? (
                    <Image
                      src={visual.src}
                      alt={visual.alt}
                      fill
                      className={visual.cutout ? "object-contain p-[8%] drop-shadow-[0_12px_20px_rgba(0,0,0,0.65)]" : "object-cover"}
                      sizes="120px"
                    />
                  ) : null}
                </Link>
              );
            })}
          </div>
        </section>

        <section className="border border-line p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="nfr-label text-fg-2">Default address</p>
            <Link
              href="/account/addresses"
              className="nfr-label text-fg-1 underline-offset-4 hover:underline"
            >
              Manage →
            </Link>
          </div>
          <p className="mt-4 text-sm text-fg-1">
            {address
              ? `${address.name} · ${address.lines.join(", ")}`
              : "No saved addresses yet."}
          </p>
        </section>

        <section className="border border-line p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="nfr-label text-fg-2">Inner circle</p>
            <Link
              href="/account/profile"
              className="nfr-label text-fg-1 underline-offset-4 hover:underline"
            >
              Preferences →
            </Link>
          </div>
          <p className="mt-4 text-sm text-fg-2">Member since 2026 · Early access on</p>
        </section>
      </div>
    </AccountShell>
  );
}
