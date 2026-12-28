import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import type { OrderStatus } from "@/data/account";

const meta: Record<
  OrderStatus,
  { label: string; tone: "solid" | "outline" | "dashed" | "muted"; icon?: "truck" | "check" | "arrow-left" | "clock" | "layers" }
> = {
  pending_confirmation: { label: "Pending confirmation", tone: "dashed", icon: "clock" },
  confirmed: { label: "Confirmed", tone: "outline", icon: "check" },
  packed: { label: "Packed", tone: "outline", icon: "layers" },
  unknown: { label: "Status unavailable", tone: "outline", icon: "clock" },
  shipped: { label: "Shipped", tone: "outline", icon: "truck" },
  delivered: { label: "Delivered", tone: "solid", icon: "check" },
  processing: { label: "Processing", tone: "dashed" },
  returned: { label: "Returned", tone: "outline", icon: "arrow-left" },
  cancelled: { label: "Cancelled", tone: "muted" },
};

export function OrderStatusBadge({ status, label }: { status: OrderStatus; label?: string }) {
  const m = meta[status] ?? meta.unknown;
  return (
    <Badge tone={m.tone} className="gap-1.5">
      {m.icon ? <Icon name={m.icon} size={11} /> : null}
      {status === "processing" ? (
        <span
          className="inline-block size-2.5 animate-spin rounded-full border border-current border-r-transparent"
          aria-hidden
        />
      ) : null}
      {label || m.label}
    </Badge>
  );
}
