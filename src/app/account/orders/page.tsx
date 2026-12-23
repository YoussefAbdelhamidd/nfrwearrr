import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { listAccountOrders } from "@/app/actions/orders";
import { AccountShell } from "@/components/account/AccountShell";
import { OrderStatusBadge } from "@/components/account/OrderStatusBadge";
import { formatPrice } from "@/lib/catalog";
import { AccountSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = {
  title: "Order history",
  description: "Your NFR orders.",
};

export default function AccountOrdersPage() {
  return (
    <Suspense fallback={<AccountSkeleton variant="list" />}>
      <OrdersPage />
    </Suspense>
  );
}

async function OrdersPage() {
  await connection();
  const orders = await listAccountOrders();

  return (
    <AccountShell
      title="Order history"
      crumbs={[
        { label: "Home", href: "/" },
        { label: "Account", href: "/account" },
        { label: "Orders" },
      ]}
    >
      {orders.length === 0 ? (
        <p className="border-t border-line py-10 text-sm text-fg-3">
          No orders yet.{" "}
          <Link href="/shop" className="text-fg-1 underline underline-offset-4">
            Shop the drop
          </Link>
        </p>
      ) : (
        <div className="overflow-x-auto border-t border-line">
          <table className="w-full min-w-[720px] text-start">
            <thead>
              <tr className="border-b border-line nfr-label text-fg-3">
                <th className="py-3 pe-4 font-normal">Order</th>
                <th className="py-3 pe-4 font-normal">Date</th>
                <th className="py-3 pe-4 font-normal">Status</th>
                <th className="py-3 pe-4 font-normal">Items</th>
                <th className="py-3 pe-4 font-normal">Payment</th>
                <th className="py-3 pe-4 font-normal">Total</th>
                <th className="py-3 font-normal" />
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-line">
                  <td className="py-4 pe-4 text-sm font-semibold text-fg-1">#{order.number}</td>
                  <td className="py-4 pe-4 text-sm text-fg-2">{order.dateLabel}</td>
                  <td className="py-4 pe-4">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="py-4 pe-4 text-sm text-fg-1">{order.itemsSummary}</td>
                  <td className="py-4 pe-4 text-sm text-fg-1">{order.paymentLabel}</td>
                  <td className="py-4 pe-4 text-sm font-semibold text-fg-1">
                    {formatPrice(order.total, order.currency)}
                  </td>
                  <td className="py-4 text-end">
                    <Link
                      href={`/account/orders/${order.number}`}
                      className="nfr-label text-fg-1 underline underline-offset-4"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AccountShell>
  );
}
