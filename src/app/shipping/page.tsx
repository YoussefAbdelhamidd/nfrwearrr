import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { ContentHero } from "@/components/content/ContentHero";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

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
    copy: "+ EGP 30 fee (placeholder)",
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

const rates = [
  {
    region: "Cairo & Giza",
    method: "Standard",
    time: "1–2 business days",
    cost: "EGP 60 · free over EGP 3,500",
  },
  {
    region: "Rest of Egypt",
    method: "Standard",
    time: "2–4 business days",
    cost: "EGP 90 · free over EGP 3,500",
  },
  {
    region: "International",
    method: "Express",
    time: "5–8 business days",
    cost: "EGP 750",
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

export default function ShippingPage() {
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
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-start">
            <thead>
              <tr className="border-b border-line nfr-label text-fg-3">
                <th className="py-3 pe-4 font-normal">Region</th>
                <th className="py-3 pe-4 font-normal">Method</th>
                <th className="py-3 pe-4 font-normal">Delivery time</th>
                <th className="py-3 font-normal">Cost</th>
              </tr>
            </thead>
            <tbody>
              {rates.map((row) => (
                <tr key={row.region} className="border-b border-line text-sm">
                  <td className="py-4 pe-4 text-fg-1">{row.region}</td>
                  <td className="py-4 pe-4 text-fg-2">{row.method}</td>
                  <td className="py-4 pe-4 text-fg-2">{row.time}</td>
                  <td className="py-4 text-fg-1">{row.cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-[12px] text-fg-3">
          All regions, times and prices are placeholders. COD availability by governorate to
          be confirmed.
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
