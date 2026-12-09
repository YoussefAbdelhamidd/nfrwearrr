import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { AccountShell } from "@/components/account/AccountShell";
import { OrderStatusBadge } from "@/components/account/OrderStatusBadge";
import { OrderTracker } from "@/components/account/OrderTracker";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { accountAddresses, accountOrders, firstNameFrom } from "@/data/account";
import { getProducts } from "@/lib/catalog-data";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Account",
  description: "Your NFR account dashboard.",
};

export default function AccountDashboardPage() {
  return (
    <Suspense fallback={<p className="px-[var(--gutter)] py-16 text-sm text-fg-3">Loading…</p>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await connection();
  const user = await getCurrentUser();
  const first = firstNameFrom(user?.name);
  const latest = accountOrders[0];
  const address = accountAddresses.find((a) => a.isDefault) ?? accountAddresses[0];
  const products = await getProducts().catch(() => []);
  const wish = products.slice(0, 3);

  return (
    <AccountShell
      title={`Welcome back, ${first}`}
      crumbs={[
        { label: "Home", href: "/" },
        { label: "Account" },
      ]}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="border border-line p-5 lg:col-span-1">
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
              Pay on delivery
            </Badge>
            <Button
              href={`/account/orders/${latest.number}`}
              variant="secondary"
              className="min-h-10 px-4 text-[11px]"
            >
              Track order →
            </Button>
          </div>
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
            {wish.map((p) => {
              const visual = p.cardImage ?? p.images[0];
              return (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  className="relative aspect-square overflow-hidden border border-line bg-ink-900"
                >
                  {visual ? (
                    <Image
                      src={visual.src}
                      alt={visual.alt}
                      fill
                      className="object-cover"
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
            {address.name} · {address.lines.join(", ")}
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
