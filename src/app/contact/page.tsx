import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ContentHero } from "@/components/content/ContentHero";
import { ContactForm } from "@/components/contact/ContactForm";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact NFR Wear | تواصل معنا",
  description:
    "Reach NFR Wear in Egypt for orders, sizing help, exchanges, returns, press, and collaborations. تواصل مع خدمة عملاء نفر وير في مصر.",
  path: "/contact",
  keywords: [
    "NFR Wear contact",
    "NFR customer care Egypt",
    "تواصل مع نفر وير",
  ],
});

export default function ContactPage() {
  return (
    <div className="pb-20">
      <ContentHero
        title="Contact"
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Contact" },
        ]}
      />

      <div className="mx-auto mt-12 grid max-w-[var(--content-max)] gap-12 px-[var(--gutter)] lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <aside className="space-y-0 divide-y divide-line border-y border-line">
          <div className="py-6">
            <p className="nfr-label text-fg-3">Customer care</p>
            <p className="mt-3 text-sm text-fg-1">
              care@nfrwear.com{" "}
              <span className="text-fg-3">(placeholder)</span>
            </p>
          </div>
          <div className="py-6">
            <p className="nfr-label text-fg-3">Orders & returns</p>
            <div className="mt-3 flex flex-col gap-2">
              <Link href="/track" className="text-sm text-fg-1 underline underline-offset-4">
                Track an order
              </Link>
              <Link href="/shipping" className="text-sm text-fg-1 underline underline-offset-4">
                Start a return
              </Link>
            </div>
          </div>
          <div className="py-6">
            <p className="nfr-label text-fg-3">Press & collabs</p>
            <p className="mt-3 text-sm text-fg-1">
              press@nfrwear.com{" "}
              <span className="text-fg-3">(placeholder)</span>
            </p>
          </div>
          <div className="py-6">
            <p className="nfr-label text-fg-3">Social</p>
            <div className="mt-3 flex flex-wrap gap-4">
              <a
                href="https://instagram.com"
                className="inline-flex items-center gap-2 text-sm text-fg-1 underline underline-offset-4"
                rel="noreferrer"
                target="_blank"
              >
                <Icon name="instagram" size={14} />
                Instagram
              </a>
              <a
                href="https://tiktok.com"
                className="inline-flex items-center gap-2 text-sm text-fg-1 underline underline-offset-4"
                rel="noreferrer"
                target="_blank"
              >
                <Icon name="tiktok" size={14} />
                TikTok
              </a>
            </div>
          </div>
          <div className="border border-line p-5">
            <p className="text-sm text-fg-2">Most answers already live in the FAQ.</p>
            <Link
              href="/faq"
              className="mt-3 inline-flex nfr-label text-fg-1 underline-offset-4 hover:underline"
            >
              FAQ →
            </Link>
          </div>
        </aside>

        <div>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
