import type { Metadata } from "next";
import { OrderItemImages } from "@/components/account/OrderItemImages";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { getAccountOrder } from "@/app/actions/orders";
import { AccountShell } from "@/components/account/AccountShell";
import { OrderStatusBadge } from "@/components/account/OrderStatusBadge";
import { OrderTracker } from "@/components/account/OrderTracker";
import { ReturnRequestClient } from "@/components/account/ReturnRequestClient";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { formatPrice } from "@/lib/catalog";
import { OrderDetailSkeleton } from "@/components/ui/Skeletons";

type Props = { params: Promise<{ number: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { number } = await params;
  return {
    title: `Order #${number.replace(/^#/, "")}`,
  };
}

export default function AccountOrderDetailPage(props: Props) {
  return (
    <Suspense fallback={<OrderDetailSkeleton />}>
      <OrderDetail {...props} />
    </Suspense>
  );
}

async function OrderDetail({ params }: Props) {
  await connection();
  const { number } = await params;
  const order = await getAccountOrder(number);
  if (!order) notFound();

  return (
    <AccountShell
      title={`Order #${order.number}`}
      crumbs={[
        { label: "Home", href: "/" },
        { label: "Account", href: "/account" },
        { label: "Order detail" },
      ]}
    >
      <div className="flex flex-wrap items-center gap-3">
        <OrderStatusBadge status={order.status} label={order.statusLabel} />
        <Badge tone="outline" className="gap-1.5">
          <Icon name="layers" size={11} />
          {order.paymentLabel}
        </Badge>
        <p className="text-sm text-fg-3">
          Placed {order.placedAt} · {order.itemCount} items
        </p>
      </div>

      <div className="mt-8 border border-line p-5">
        <OrderTracker steps={order.tracker} />
        <div className="mt-6">
          <Button href={`/track?order=${encodeURIComponent(order.number)}`} variant="secondary">
            Track with courier →
          </Button>
        </div>
      </div>

      <ul className="mt-8 divide-y divide-line border-y border-line">
        {order.items.map((item) => (
          <li key={item.id} className="flex gap-4 py-5">
            <Link
              href={item.href}
              className="relative size-24 shrink-0 overflow-hidden border border-line bg-ink-900 sm:size-28"
            >
              <OrderItemImages visuals={item.visuals} size="account" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.06em] text-fg-1" data-no-translate>
                    {item.name}
                  </p>
                  <p className="mt-1 text-sm text-fg-3">{item.color ? <><span>Color</span>: <span>{item.color}</span>{" · "}</> : null}<span>Size</span> {item.size}</p>
                </div>
                <p className="text-sm text-fg-1">
                  {formatPrice(item.unitPrice * item.qty, order.currency)}
                </p>
              </div>
              <p className="mt-3 text-sm text-fg-3">
                Qty {item.qty}
                {item.qty > 1
                  ? ` · ${formatPrice(item.unitPrice, order.currency)} each`
                  : null}
              </p>
              <div className="mt-3 flex flex-wrap gap-4">
                <button type="button" className="nfr-label text-fg-3 underline underline-offset-4">
                  Remove
                </button>
                <button type="button" className="nfr-label text-fg-3 underline underline-offset-4">
                  Move to wishlist
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="border border-line p-5">
          <p className="nfr-label text-fg-3">Shipping address</p>
          <p className="mt-3 text-sm text-fg-1" data-no-translate>{order.shippingAddress.name}</p>
          {order.shippingAddress.lines.map((line) => (
            <p key={line} className="text-sm text-fg-2">
              {line}
            </p>
          ))}
        </div>
        <div className="border border-line p-5">
          <p className="nfr-label text-fg-3">Payment</p>
          <p className="mt-3 text-sm text-fg-1">{order.paymentLabel}</p>
          {order.codFee > 0 ? (
            <p className="mt-2 text-sm text-fg-3">
              Includes {formatPrice(order.codFee, order.currency)} COD fee.
            </p>
          ) : null}
        </div>
        <div className="border border-line p-5">
          <p className="nfr-label text-fg-3">Summary</p>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-4 text-fg-2">
              <dt>Subtotal</dt>
              <dd>{formatPrice(order.subtotal, order.currency)}</dd>
            </div>
            {order.discount > 0 ? (
              <div className="flex justify-between gap-4 text-fg-2">
                <dt>{order.discountCode ? "Discount (" + order.discountCode + ")" : "Discount"}</dt>
                <dd>-{formatPrice(order.discount, order.currency)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-4 text-fg-2">
              <dt>Shipping</dt>
              <dd>
                {order.shipping === 0 ? "Free" : formatPrice(order.shipping, order.currency)}
              </dd>
            </div>
            {order.codFee > 0 ? (
              <div className="flex justify-between gap-4 text-fg-2">
                <dt>Cash on delivery fee</dt>
                <dd>{formatPrice(order.codFee, order.currency)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-4 text-fg-3">
              <dt>VAT</dt>
              <dd>Included</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-line pt-3 text-fg-1">
              <dt className="nfr-label">Total</dt>
              <dd className="font-display text-[28px] leading-none text-glow">
                {formatPrice(order.total, order.currency)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        <ReturnRequestClient
          orderId={order.id}
          orderStatus={order.status}
          items={order.items}
        />
        <Button href="/contact" variant="secondary">
          Need help?
        </Button>
      </div>
    </AccountShell>
  );
}
