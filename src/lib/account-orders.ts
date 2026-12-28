import type {
  AccountOrder,
  AccountOrderItem,
  OrderStatus,
  TrackerStep,
} from "@/data/account";
import {
  resolveOrderImages,
  type OrderCatalogProduct,
  type OrderImageItem,
} from "@/lib/order-images";

type Amount = string | number | null | undefined;

export type ApiOrder = {
  id?: number | string;
  order_number?: string;
  status?: string;
  currency?: string;
  grand_total?: Amount;
  placed_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  item_count?: number | null;
  customer_name_snapshot?: string | null;
  customer_phone_snapshot?: string | null;
  payment_method?: string | null;
  payment?: { method?: string; status?: string; amount?: Amount } | null;
  shipping_address?: {
    full_name?: string;
    phone?: string;
    line1?: string;
    line2?: string | null;
    city?: string;
    governorate?: string;
    area?: string | null;
    postal_code?: string | null;
    country_code?: string | null;
  } | null;
  totals?: {
    subtotal?: Amount;
    discount_total?: Amount;
    shipping_total?: Amount;
    tax_total?: Amount;
    cod_fee?: Amount;
    grand_total?: Amount;
  };
  promo_code?: string | null;
  items?: Array<
    OrderImageItem & {
      id?: number | string;
      size?: string | null;
      quantity?: number | string;
      unit_price?: Amount;
      line_total?: Amount;
    }
  >;
  shipment?: { status?: string; tracking_number?: string | null } | null;
  status_events?: Array<{ status?: string; occurred_at?: string | null; note?: string | null }>;
  catalog?: OrderCatalogProduct[];
};

function money(value: Amount) {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function normalize(value: string | null | undefined) {
  return (value ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function normalizePayment(method: string | null | undefined) {
  const m = normalize(method).replace(/_/g, "");
  if (m === "cod" || m === "cashondelivery" || m === "cash") return "cod";
  return m;
}

function mapStatus(raw: string | undefined): OrderStatus {
  const status = normalize(raw);
  if (status === "shipped" || status === "out_for_delivery" || status === "failed_delivery") return "shipped";
  if (status === "delivered") return "delivered";
  if (status === "returned" || status === "refunded") return "returned";
  if (status === "cancelled" || status === "canceled") return "cancelled";
  if (status === "pending_confirmation" || status === "pending") return "pending_confirmation";
  if (status === "confirmed") return "confirmed";
  if (status === "packed") return "packed";
  if (status === "processing") return "processing";
  return "unknown";
}

function paymentLabel(method: string) {
  switch (method) {
    case "cod":
      return "Pay on delivery";
    case "instapay":
      return "InstaPay";
    case "card":
      return "Card";
    case "wallet":
      return "Wallet";
    default:
      return "Not specified";
  }
}

function paymentMethod(method: string): AccountOrder["paymentMethod"] {
  if (method === "instapay" || method === "card" || method === "wallet" || method === "cod") {
    return method;
  }
  return "unknown";
}

function parseDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  let value = iso.trim();
  // Laravel stores naive database timestamps in UTC.
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(value)) {
    value = value.replace(" ", "T") + "Z";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(iso: string | null | undefined) {
  const date = parseDate(iso);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Cairo",
  }).format(date);
}

export function formatOrderDateTime(iso: string | null | undefined) {
  const date = parseDate(iso);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Africa/Cairo",
  }).format(date);
}

function buildTracker(order: ApiOrder): TrackerStep[] {
  const raw = normalize(order.status);
  const events = order.status_events ?? [];
  const eventDate = (...keys: string[]) => {
    for (let i = events.length - 1; i >= 0; i--) {
      if (keys.includes(normalize(events[i].status)) && parseDate(events[i].occurred_at)) {
        return formatDate(events[i].occurred_at);
      }
    }
    return "—";
  };

  const ordered: TrackerStep = {
    id: "ordered",
    label: "Ordered",
    date: formatDate(order.placed_at || order.created_at),
    state: "done",
  };

  const flow = [
    { id: "confirmed", label: "Confirmed", keys: ["confirmed"] },
    { id: "processing", label: "Processing", keys: ["processing"] },
    { id: "packed", label: "Packed", keys: ["packed"] },
    { id: "shipped", label: "Shipped", keys: ["shipped"] },
    { id: "delivered", label: "Delivered", keys: ["delivered"] },
  ];

  if (raw === "cancelled" || raw === "canceled") {
    return [
      ordered,
      { id: "cancelled", label: "Cancelled", date: eventDate("cancelled", "canceled"), state: "current" },
    ];
  }

  if (raw === "returned" || raw === "refunded") {
    return [
      ordered,
      { id: "returned", label: raw === "refunded" ? "Refunded" : "Returned", date: eventDate(raw), state: "current" },
    ];
  }

  if (raw === "failed_delivery") {
    return [
      ordered,
      { id: "shipped", label: "Shipped", date: eventDate("shipped"), state: "done" },
      { id: "failed", label: "Delivery failed", date: eventDate("failed_delivery"), state: "current" },
      { id: "delivered", label: "Delivered", date: "—", state: "todo" },
    ];
  }

  const pending = raw === "pending_confirmation" || raw === "pending";
  const current = raw === "out_for_delivery" ? "shipped" : raw;
  const index = flow.findIndex((step) => step.id === current);

  if (!pending && index < 0) {
    return [ordered, ...flow.map((step): TrackerStep => ({
      id: step.id, label: step.label, date: "—", state: "todo",
    }))];
  }

  const steps: TrackerStep[] = [ordered];
  if (pending) {
    steps.push({
      id: "pending",
      label: "Pending confirmation",
      date: "—",
      state: "current",
    });
  }

  flow.forEach((step, i) => {
    let state: TrackerStep["state"] = "todo";
    if (index >= 0) {
      if (i < index || raw === "delivered") state = "done";
      else if (i === index) state = "current";
    }
    steps.push({
      id: step.id,
      label: step.label,
      date: state === "todo" ? "—" : eventDate(...step.keys),
      state,
    });
    if (step.id === "shipped" && (raw === "out_for_delivery" || eventDate("out_for_delivery") !== "—")) {
      if (raw === "out_for_delivery") steps[steps.length - 1].state = "done";
      steps.push({
        id: "ofd",
        label: "Out for delivery",
        date: eventDate("out_for_delivery"),
        state: raw === "out_for_delivery" ? "current" : raw === "delivered" ? "done" : "todo",
      });
    }
  });
  return steps;
}

function mapItems(order: ApiOrder): AccountOrderItem[] {
  return (order.items ?? []).map((item, index) => {
    const resolved = resolveOrderImages(item, order.catalog ?? []);
    const qty = Number(item.quantity ?? 1);
    const unitPrice = money(item.unit_price);
    return {
      id: String(item.id ?? `${order.id ?? "order"}-${index}`),
      name: item.name || item.title || item.sku || "Item",
      sku: item.sku || "",
      color: item.color || "",
      size: item.size || "—",
      qty: Number.isFinite(qty) ? qty : 0,
      unitPrice,
      lineTotal:
        item.line_total != null
          ? money(item.line_total)
          : Math.round(unitPrice * (Number.isFinite(qty) ? qty : 0) * 100) / 100,
      image: resolved.visuals[0]?.src || "",
      visuals: resolved.visuals,
      href: resolved.href,
    };
  });
}

function text(value: unknown) {
  return value == null ? "" : String(value).trim();
}

export function mapApiOrder(raw: ApiOrder, detailed = false): AccountOrder {
  const items = detailed ? mapItems(raw) : [];
  const itemCount =
    detailed && Array.isArray(raw.items)
      ? items.reduce((n, i) => n + i.qty, 0)
      : Number(raw.item_count ?? 0);
  const address = raw.shipping_address;

  const street: string[] = [];
  for (const value of [address?.line1, address?.line2]) {
    const line = text(value);
    if (line && !street.some((s) => s.toLowerCase() === line.toLowerCase())) street.push(line);
  }

  const locality: string[] = [];
  for (const value of [address?.area, address?.city, address?.governorate, address?.postal_code]) {
    const part = text(value);
    if (!part) continue;
    const duplicate = [...street, ...locality].some(
      (existing) => existing.toLowerCase() === part.toLowerCase(),
    );
    if (!duplicate) locality.push(part);
  }
  const lines = [...street, ...(locality.length ? [locality.join(", ")] : [])];

  const method = normalizePayment(raw.payment?.method || raw.payment_method);
  const subtotal =
    raw.totals?.subtotal != null
      ? money(raw.totals.subtotal)
      : items.length
        ? items.reduce((sum, item) => sum + (item.lineTotal ?? item.unitPrice * item.qty), 0)
        : money(raw.grand_total);
  const discount = Math.abs(money(raw.totals?.discount_total));
  const shipping = money(raw.totals?.shipping_total);
  const tax = money(raw.totals?.tax_total);
  const total = money(raw.totals?.grand_total ?? raw.grand_total);

  // The backend does not currently charge a separate COD fee. Only show a fee
  // that is explicitly recorded or actually included in the stored grand total.
  let codFee = 0;
  if (raw.totals?.cod_fee != null) {
    codFee = Math.max(0, money(raw.totals.cod_fee));
  } else if (method === "cod" && raw.totals) {
    const difference = Math.round((total - (subtotal - discount + shipping + tax)) * 100) / 100;
    if (difference > 0) codFee = difference;
  }

  const placed = raw.placed_at || raw.created_at;
  const updateCandidates = [
    raw.updated_at,
    ...(raw.status_events ?? []).map((event) => event.occurred_at),
  ]
    .map((value) => ({ value, date: parseDate(value) }))
    .filter((entry): entry is { value: string; date: Date } => Boolean(entry.value && entry.date))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
  const latest = updateCandidates[0]?.value || placed;

  const status = mapStatus(raw.status);
  const rawStatus = normalize(raw.status);

  return {
    id: String(raw.id ?? raw.order_number ?? ""),
    number: String(raw.order_number ?? raw.id ?? ""),
    dateLabel: formatDate(placed),
    placedAt: formatDate(placed),
    placedAtTime: formatOrderDateTime(placed),
    updatedAt: formatOrderDateTime(latest),
    status,
    statusLabel:
      rawStatus === "out_for_delivery"
        ? "Out for delivery"
        : rawStatus === "failed_delivery"
          ? "Delivery failed"
          : rawStatus === "refunded"
            ? "Refunded"
            : undefined,
    paymentLabel: paymentLabel(method),
    paymentMethod: paymentMethod(method),
    itemCount,
    itemsSummary: `${itemCount} item${itemCount === 1 ? "" : "s"}`,
    total,
    currency: raw.currency || "EGP",
    subtotal,
    discount,
    discountCode: raw.promo_code || undefined,
    shipping,
    tax,
    codFee,
    tracker: buildTracker(raw),
    shippingAddress: {
      name: text(address?.full_name) || text(raw.customer_name_snapshot) || "—",
      lines: lines.length ? lines : ["—"],
      phone: text(address?.phone) || text(raw.customer_phone_snapshot) || "—",
    },
    items,
  };
}
