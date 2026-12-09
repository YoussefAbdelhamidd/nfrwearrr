import type {
  AccountOrder,
  AccountOrderItem,
  OrderStatus,
  TrackerStep,
} from "@/data/account";

type ApiOrder = {
  id?: number | string;
  order_number?: string;
  status?: string;
  currency?: string;
  grand_total?: string | number;
  placed_at?: string | null;
  item_count?: number | null;
  payment?: { method?: string; status?: string; amount?: string | number } | null;
  shipping_address?: {
    full_name?: string;
    phone?: string;
    line1?: string;
    line2?: string | null;
    city?: string;
    governorate?: string;
    area?: string | null;
    postal_code?: string | null;
  } | null;
  totals?: {
    subtotal?: string | number;
    discount_total?: string | number;
    shipping_total?: string | number;
    tax_total?: string | number;
    grand_total?: string | number;
  };
  items?: Array<{
    id?: number | string;
    sku?: string;
    name?: string;
    color?: string;
    size?: string;
    quantity?: number;
    unit_price?: string | number;
  }>;
  shipment?: { status?: string; tracking_number?: string | null } | null;
  status_events?: Array<{ status?: string; occurred_at?: string | null; note?: string | null }>;
};

function money(value: string | number | undefined | null) {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function mapStatus(raw: string | undefined): OrderStatus {
  const status = (raw ?? "processing").toLowerCase();
  if (status === "shipped" || status === "out_for_delivery") return "shipped";
  if (status === "delivered") return "delivered";
  if (status === "returned" || status === "refunded") return "returned";
  if (status === "cancelled" || status === "canceled") return "cancelled";
  return "processing";
}

function paymentLabel(method: string | undefined) {
  switch ((method ?? "").toLowerCase()) {
    case "instapay":
      return "InstaPay";
    case "card":
      return "Card";
    case "wallet":
      return "Wallet";
    default:
      return "Pay on delivery";
  }
}

function paymentMethod(
  method: string | undefined,
): AccountOrder["paymentMethod"] {
  switch ((method ?? "").toLowerCase()) {
    case "instapay":
      return "instapay";
    case "card":
      return "card";
    case "wallet":
      return "wallet";
    default:
      return "cod";
  }
}

function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function buildTracker(order: ApiOrder): TrackerStep[] {
  const status = mapStatus(order.status);
  const placed = formatDate(order.placed_at).replace(/,.*/, "");
  const events = order.status_events ?? [];
  const labelFor = (key: string) =>
    events.find((e) => (e.status ?? "").toLowerCase().includes(key))?.occurred_at;

  const steps: TrackerStep[] = [
    { id: "ordered", label: "Ordered", date: placed, state: "done" },
    {
      id: "packed",
      label: "Packed",
      date: formatDate(labelFor("pack")).replace(/,.*/, "") || "—",
      state: status === "processing" ? "current" : "done",
    },
    {
      id: "shipped",
      label: "Shipped",
      date: formatDate(labelFor("ship")).replace(/,.*/, "") || "—",
      state:
        status === "shipped" ? "current" : status === "delivered" || status === "returned" ? "done" : "todo",
    },
    {
      id: "ofd",
      label: "Out for delivery",
      date: "—",
      state: status === "shipped" ? "todo" : status === "delivered" ? "done" : "todo",
    },
    {
      id: "delivered",
      label: "Delivered",
      date: status === "delivered" ? formatDate(order.placed_at).replace(/,.*/, "") : "—",
      state: status === "delivered" ? "done" : "todo",
    },
  ];

  if (status === "cancelled") {
    return [
      { id: "ordered", label: "Ordered", date: placed, state: "done" },
      { id: "cancelled", label: "Cancelled", date: placed, state: "current" },
    ];
  }

  return steps;
}

function mapItems(order: ApiOrder): AccountOrderItem[] {
  return (order.items ?? []).map((item, index) => ({
    id: String(item.id ?? `${order.id ?? "order"}-${index}`),
    name: item.name || item.sku || "Item",
    size: item.size || "—",
    qty: Number(item.quantity ?? 1),
    unitPrice: money(item.unit_price),
    image: "/nfr/assets/pack/product-card-1.jpg",
    href: "/shop",
  }));
}

export function mapApiOrder(raw: ApiOrder, detailed = false): AccountOrder {
  const items = detailed ? mapItems(raw) : [];
  const itemCount = raw.item_count ?? items.reduce((n, i) => n + i.qty, 0);
  const address = raw.shipping_address;
  const lines = address
    ? [
        address.line1,
        address.line2,
        [address.area, address.city, address.governorate, address.postal_code]
          .filter(Boolean)
          .join(", "),
      ].filter((line): line is string => Boolean(line && String(line).trim()))
    : [];

  return {
    id: String(raw.id ?? raw.order_number ?? ""),
    number: String(raw.order_number ?? raw.id ?? ""),
    dateLabel: formatDate(raw.placed_at),
    placedAt: formatDate(raw.placed_at),
    status: mapStatus(raw.status),
    paymentLabel: paymentLabel(raw.payment?.method),
    paymentMethod: paymentMethod(raw.payment?.method),
    itemCount,
    itemsSummary: `${itemCount} item${itemCount === 1 ? "" : "s"}`,
    total: money(raw.totals?.grand_total ?? raw.grand_total),
    currency: raw.currency || "EGP",
    subtotal: money(raw.totals?.subtotal ?? raw.grand_total),
    discount: money(raw.totals?.discount_total),
    shipping: money(raw.totals?.shipping_total),
    codFee: raw.payment?.method === "cod" ? 30 : 0,
    tracker: buildTracker(raw),
    shippingAddress: {
      name: address?.full_name || "—",
      lines: lines.length ? lines : ["—"],
      phone: address?.phone || "—",
    },
    items,
  };
}
