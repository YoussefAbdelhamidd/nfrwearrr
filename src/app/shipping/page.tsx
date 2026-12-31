import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { ContentHero } from "@/components/content/ContentHero";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { ShippingRates } from "@/components/content/ShippingRates";
import { getShippingRates } from "@/lib/shipping-rates";

export const metadata: Metadata = buildPageMetadata({
  title: "Shipping, Cash on Delivery & Returns in Egypt | الشحن والاسترجاع",
  description:
    "NFR Wear Egypt-wide shipping rates, delivery timelines across Cairo, Alexandria & all governorates, cash on delivery (COD), and returns policy. تفاصيل الشحن والدفع عند الاستلام والاسترجاع في مصر.",
  path: "/shipping",
  keywords: [
    "NFR Wear shipping Egypt",
    "cash on delivery streetwear Egypt",
    "الشحن في مصر نفر وير",
    "دفع عند الاستلام مصر",
  ],
});

const highlights = [
  {
    icon: "truck" as const,
    title: "Free shipping",
    copy: "On orders over EGP 3,500",
  },
  {
    icon: "layers" as const,
    title: "Cash on delivery",
    copy: "Pay on delivery; any extra fee is shown at checkout",
  },
  {
    icon: "arrow-left" as const,
    title: "15-day size exchanges",
    copy: "Returns only for defects or mistakes",
  },
  {
    icon: "clock" as const,
    title: "Ships in 24h",
    copy: "Order before 1 PM",
  },
];

const steps = [
  {
    n: "01",
    title: "Request",
    copy: "Start a return from your account or with your order number.",
  },
  {
    n: "02",
    title: "Pack",
    copy: "Unworn, tags on, original bag. We arrange the pickup.",
  },
  {
    n: "03",
    title: "Refund",
    copy: "For a manufacturing defect or an order mistake, refunded to your original payment — or by bank transfer for COD orders — within 5–7 days of arrival.",
  },
];

export default async function ShippingPage() {
  const zones = await getShippingRates();
  return (
    <div className="pb-20">
      <ContentHero
        title="Shipping & returns"
        centered
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Help", href: "/faq" },
          { label: "Shipping & returns" },
        ]}
      />

      <div className="mx-auto mt-10 grid max-w-[var(--content-max)] gap-4 px-[var(--gutter)] sm:grid-cols-2 lg:grid-cols-4">
        {highlights.map((h) => (
          <div key={h.title} className="border border-line p-5">
            <Icon name={h.icon} size={18} />
            <p className="nfr-label mt-4 text-fg-1">{h.title}</p>
            <p className="mt-2 text-sm text-fg-3">{h.copy}</p>
          </div>
        ))}
      </div>

      <section className="mx-auto mt-16 max-w-[var(--content-max)] px-[var(--gutter)]">
        <div className="flex items-center gap-4">
          <h2 className="nfr-label shrink-0 text-fg-1">Shipping rates</h2>
          <div className="h-px flex-1 bg-line" />
        </div>
        <ShippingRates zones={zones} />
        <p className="mt-4 text-[12px] text-fg-3">
          Delivery times are estimates. Your final shipping fee is shown at checkout.
        </p>
        <p className="mt-2 text-[12px] text-fg-3">
          Online checkout is available for addresses in Egypt.{" "}
          <Link href="/contact" className="underline underline-offset-4">
            Contact us about international shipping
          </Link>
        </p>
      </section>

      <section className="mx-auto mt-16 max-w-[var(--content-max)] px-[var(--gutter)]">
        <div className="flex items-center gap-4">
          <h2 className="nfr-label shrink-0 text-fg-1">Returns in 3 steps</h2>
          <div className="h-px flex-1 bg-line" />
        </div>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n}>
              <p className="font-display text-[40px] leading-none text-fg-3">{s.n}</p>
              <p className="nfr-label mt-4 text-fg-1">{s.title}</p>
              <p className="mt-3 text-sm leading-relaxed text-fg-2">{s.copy}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/account/orders">Start a return</Button>
          <Button href="/size-guide" variant="secondary">
            Exchange a size
          </Button>
        </div>
      </section>
    </div>
  );
}
