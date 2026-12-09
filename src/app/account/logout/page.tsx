import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { listAccountOrders } from "@/app/actions/orders";
import { AccountShell } from "@/components/account/AccountShell";
import { LogoutModal } from "@/components/account/LogoutModal";
import { OrderStatusBadge } from "@/components/account/OrderStatusBadge";
import { OrderTracker } from "@/components/account/OrderTracker";
import { firstNameFrom } from "@/data/account";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Log out",
  description: "Sign out of NFR.",
};

export default function AccountLogoutPage() {
  return (
    <Suspense fallback={<p className="px-[var(--gutter)] py-16 text-sm text-fg-3">Loading…</p>}>
      <LogoutPage />
    </Suspense>
  );
}

async function LogoutPage() {
  await connection();
  const user = await getCurrentUser();
  const first = firstNameFrom(user?.name);
  const latest = (await listAccountOrders())[0] ?? null;

  return (
    <>
      <AccountShell
        title={`Welcome back, ${first}`}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Account" },
        ]}
      >
        <section className="border border-line p-5 opacity-40">
          {latest ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="nfr-label text-fg-2">Latest order · #{latest.number}</p>
                <OrderStatusBadge status={latest.status} />
              </div>
              <div className="mt-6">
                <OrderTracker steps={latest.tracker} />
              </div>
            </>
          ) : (
            <p className="text-sm text-fg-3">No recent orders.</p>
          )}
        </section>
      </AccountShell>
      <LogoutModal signedIn={Boolean(user)} />
    </>
  );
}
