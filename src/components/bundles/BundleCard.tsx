import Image from "next/image";
import Link from "next/link";
import {
  colorInfoForProduct,
  resolveBundlePricing,
  resolveBundleProducts,
  type BundleDefinition,
} from "@/data/bundles";
import { formatPrice, type Product } from "@/lib/catalog";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";

type Props = {
  bundle: BundleDefinition;
  products: Product[];
  priority?: boolean;
  className?: string;
};

export function BundleCard({ bundle, products, priority, className }: Props) {
  const { tops, bottoms } = resolveBundleProducts(bundle, products);
  const topSample = tops[0];
  const bottomSample = bottoms[0];
  const topPrice = topSample?.price ?? (bundle.slug === "crewneck-sweatpants" ? 750 : 850);
  const bottomPrice = bottomSample?.price ?? 800;
  const currency = topSample?.currency ?? bottomSample?.currency ?? "EGP";
  const pricing = resolveBundlePricing(bundle, topPrice, bottomPrice);
  const cover = bundle.images[0];

  const topColors = tops.map(colorInfoForProduct);
  const bottomColors = bottoms.map(colorInfoForProduct);

  return (
    <Link
      href={`/bundles/${bundle.slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden border border-line bg-black/25 transition-colors hover:border-line-strong",
        className,
      )}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-transparent [background-image:radial-gradient(ellipse_at_50%_45%,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0.02)_45%,transparent_72%)]">
        {cover ? (
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            priority={priority}
            quality={90}
            className="object-contain object-bottom pt-3 drop-shadow-[0_18px_32px_rgba(0,0,0,0.6)] transition-transform duration-[var(--dur-base)] ease-[var(--ease)] group-hover:scale-[1.03]"
            sizes="(max-width:768px) 100vw, 50vw"
          />
        ) : null}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink-1000/70 via-ink-1000/20 to-transparent" />
        <div className="absolute start-3 top-3 flex flex-wrap items-center gap-2">
          <Badge tone="solid">Mix &amp; Match Set</Badge>
          {pricing.hasDiscount ? (
            <Badge tone="outline">Save {formatPrice(pricing.savings, currency)}</Badge>
          ) : null}
        </div>
        <span className="absolute end-3 top-3 border border-line-strong bg-ink-1000/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-fg-2 backdrop-blur-sm">
          {bundle.images.length} looks
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5 md:p-6">
        <div>
          <p className="nfr-label text-fg-3">{bundle.eyebrow}</p>
          <h3 className="font-display mt-2 text-[26px] leading-[1.02] text-fg-1 md:text-[32px]">
            {bundle.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-fg-2">{bundle.tagline}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-3 text-[11px] uppercase tracking-[0.12em] text-fg-3">
            <span className="inline-flex items-center gap-2">
              <span>Top:</span>
              <span className="inline-flex items-center gap-1.5">
                {topColors.map((c) => (
                  <span
                    key={c.label}
                    title={c.label}
                    className="h-3.5 w-3.5 rounded-full border border-white/40"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span>Pants:</span>
              <span className="inline-flex items-center gap-1.5">
                {bottomColors.map((c) => (
                  <span
                    key={c.label}
                    title={c.label}
                    className="h-3.5 w-3.5 rounded-full border border-white/40"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </span>
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
          <div className="flex items-baseline gap-2.5">
            <span className="text-lg font-semibold text-fg-1">
              {formatPrice(pricing.finalPrice, currency)}
            </span>
            {pricing.hasDiscount ? (
              <span className="text-xs text-fg-3 line-through">
                {formatPrice(pricing.combinedPrice, currency)}
              </span>
            ) : null}
          </div>
          <span className="nfr-label text-fg-1 underline-offset-4 group-hover:underline">
            Build your set →
          </span>
        </div>
      </div>
    </Link>
  );
}
