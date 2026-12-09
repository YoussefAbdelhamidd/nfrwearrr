import type { Metadata } from "next";
import Link from "next/link";
import { AccountShell } from "@/components/account/AccountShell";
import { OrderStatusBadge } from "@/components/account/OrderStatusBadge";
import { accountOrders } from "@/data/account";
import { formatPrice } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Order history",
  description: "Your NFR orders.",
};

export default function AccountOrdersPage() {
  return (
    <AccountShell
      title="Order history"
      crumbs={[
        { label: "Home", href: "/" },
        { label: "Account", href: "/account" },
        { label: "Orders" },
      ]}
    >
      <div className="overflow-x-auto border-t border-line">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="border-b border-line nfr-label text-fg-3">
              <th className="py-3 pr-4 font-normal">Order</th>
              <th className="py-3 pr-4 font-normal">Date</th>
              <th className="py-3 pr-4 font-normal">Status</th>
              <th className="py-3 pr-4 font-normal">Items</th>
              <th className="py-3 pr-4 font-normal">Payment</th>
              <th className="py-3 pr-4 font-normal">Total</th>
              <th className="py-3 font-normal" />
            </tr>
          </thead>
          <tbody>
            {accountOrders.map((order) => (
              <tr key={order.id} className="border-b border-line">
                <td className="py-4 pr-4 text-sm font-semibold text-fg-1">
                  #{order.number}
                </td>
                <td className="py-4 pr-4 text-sm text-fg-2">{order.dateLabel}</td>
                <td className="py-4 pr-4">
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="py-4 pr-4 text-sm text-fg-1">{order.itemsSummary}</td>
                <td className="py-4 pr-4 text-sm text-fg-1">{order.paymentLabel}</td>
                <td className="py-4 pr-4 text-sm font-semibold text-fg-1">
                  {formatPrice(order.total, order.currency)}
                </td>
                <td className="py-4 text-right">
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
    </AccountShell>
  );
}
