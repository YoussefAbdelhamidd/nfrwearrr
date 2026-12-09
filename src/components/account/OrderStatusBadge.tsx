import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import type { OrderStatus } from "@/data/account";

const meta: Record<
  OrderStatus,
  { label: string; tone: "solid" | "outline" | "dashed" | "muted"; icon?: "truck" | "check" | "arrow-left" }
> = {
  shipped: { label: "Shipped", tone: "outline", icon: "truck" },
  delivered: { label: "Delivered", tone: "solid", icon: "check" },
  processing: { label: "Processing", tone: "dashed" },
  returned: { label: "Returned", tone: "outline", icon: "arrow-left" },
  cancelled: { label: "Cancelled", tone: "muted" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const m = meta[status];
  return (
    <Badge tone={m.tone} className="gap-1.5">
      {m.icon ? <Icon name={m.icon} size={11} /> : null}
      {status === "processing" ? (
        <span
          className="inline-block size-2.5 animate-spin rounded-full border border-current border-r-transparent"
          aria-hidden
        />
      ) : null}
      {m.label}
    </Badge>
  );
}
