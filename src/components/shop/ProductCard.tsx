import Image from "next/image";
import Link from "next/link";
import { formatPrice, type Product } from "@/lib/catalog";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { CUTOUT_BACKDROP_CLASS, CUTOUT_IMAGE_CLASS, getProductCardVisual } from "@/lib/product-thumbnails";

type Props = {
  product: Product;
  className?: string;
  priority?: boolean;
  sizes?: string;
};

function statusFor(product: Product): {
  label: string;
  tone: "solid" | "dashed" | "muted" | "outline";
} | null {
  const hasVariants = product.variants.length > 0;
  const inStock = product.variants.some((v) => v.inStock);
  if (hasVariants && !inStock) return { label: "Sold out", tone: "muted" };
  if (product.badge === "NEW") return { label: "New", tone: "solid" };
  if (product.badge === "SET") return { label: "Set", tone: "outline" };
  const stocked = product.variants.filter((v) => v.inStock).length;
  if (hasVariants && stocked > 0 && stocked <= 2) {
    return { label: "Low stock", tone: "dashed" };
  }
  return null;
}

export function ProductCard({
  product,
  className,
  priority,
  sizes = "(max-width:768px) 50vw, 25vw",
}: Props) {
  const visual = getProductCardVisual(product);
  const cutout = visual?.cutout ?? false;
  const status = statusFor(product);
  const soldOut = status?.label === "Sold out";

  return (
    <Link
      href={`/product/${product.slug}`}
      className={cn("group block", className)}
    >
      <div className={cn("relative aspect-[3/4] overflow-hidden border border-line/60", cutout ? CUTOUT_BACKDROP_CLASS : "bg-white/[0.02]")}>
        {visual ? (
          <Image
            src={visual.src}
            alt={visual.alt}
            fill
            priority={priority}
            quality={90}
            className={cn(
              cutout
                ? CUTOUT_IMAGE_CLASS
                : "object-cover transition-transform duration-[var(--dur-base)] ease-[var(--ease)] group-hover:scale-[1.03]",
              soldOut && "opacity-55",
            )}
            sizes={sizes}
          />
        ) : null}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink-1000/80 to-transparent" />
        {status ? (
          <span className="absolute start-3 top-3">
            <Badge tone={status.tone}>{status.label}</Badge>
          </span>
        ) : null}
        <span
          className="absolute end-3 top-3 text-fg-1 opacity-70 transition-opacity group-hover:opacity-100"
          aria-hidden
        >
          <Icon name="heart" size={16} />
        </span>
      </div>
      <div className="mt-3">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-1 md:text-[13px]" data-no-translate>
          {product.name.replace(/^NFR\s+/i, "")}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-2">
          <span>{formatPrice(product.price, product.currency)}</span>
          {soldOut ? <span className="nfr-label text-fg-3">Sold out</span> : null}
        </p>
      </div>
    </Link>
  );
}
