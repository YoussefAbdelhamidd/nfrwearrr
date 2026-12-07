import type { Metadata } from "next";
import Image from "next/image";
import { assets } from "@/data/assets";
import { Accordion } from "@/components/ui/Accordion";
import { ContactForm } from "@/components/contact/ContactForm";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = {
  title: "Contact",
  description: "Enter the house of NFR — questions, collaborations, and studio inquiries.",
};

const faqs = [
  {
    id: "ship",
    title: "Where do you ship?",
    content:
      "Shipping regions and timelines will be published once logistics are confirmed.",
  },
  {
    id: "showroom",
    title: "Can I visit the showroom?",
    content:
      "Studio / showroom visit details are pending verification. Use the form to inquire.",
  },
  {
    id: "track",
    title: "How do I track my order?",
    content:
      "Use the tracking token from checkout confirmation on the Track page (/track), or email order support with your order number.",
  },
  {
    id: "returns",
    title: "What is your return policy?",
    content:
      "Returns are reviewed after delivery. Open a request from order support; items are inspected before restock or refund.",
  },
  {
    id: "collab",
    title: "Interested in a collaboration?",
    content:
      "Select Collaboration in the inquiry type and tell us about your project.",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div className="relative mx-auto hidden min-h-[340px] max-w-[1600px] lg:grid lg:grid-cols-[0.9fr_1.2fr]">
          <div className="relative z-10 flex flex-col justify-center bg-background px-16 py-14">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
              NFR — CONTACT
            </p>
            <h1 className="mt-4 font-display text-[56px] leading-[0.98] text-gold">
              ENTER THE
              <br />
              HOUSE OF NFR
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#d8cfc0]">
              We’re here to connect. Whether you have a question, a collaboration
              in mind, or want to visit our studio, reach out and step deeper into
              the world of NFR.
            </p>
            <div className="mt-6 h-px w-16 bg-gold/70" />
          </div>
          <div className="relative min-h-[340px]">
            <Image
              src={assets.contact.pharaoh.src}
              alt={assets.contact.pharaoh.alt}
              fill
              priority
              quality={92}
              className="object-cover object-[70%_center]"
              sizes="55vw"
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-background to-transparent" />
          </div>
        </div>

        <div className="relative px-5 py-12 text-center lg:hidden">
          <div className="absolute inset-0">
            <Image
              src={assets.contact.pharaoh.src}
              alt=""
              fill
              className="object-cover object-top opacity-45"
              sizes="100vw"
              priority
            />
            <div className="absolute inset-0 bg-background/70" />
          </div>
          <div className="relative z-10">
            <h1 className="font-display text-[36px] leading-tight text-gold">
              ENTER THE
              <br />
              HOUSE OF NFR
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Have a question, collaboration idea or anything else? We’d love to hear
              from you.
            </p>
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-[1440px] px-5 py-12 lg:px-8">
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 hidden h-12 opacity-40 lg:block">
          <Image
            src={assets.contact.floor.src}
            alt=""
            fill
            className="object-cover"
            sizes="100vw"
          />
        </div>

        {/* Mobile form first */}
        <div className="lg:hidden">
          <h2 className="mb-6 font-display text-2xl text-gold">CONTACT US</h2>
          <ContactForm compact />
          <div className="relative mx-auto mt-12 aspect-[256/162] max-w-xs">
            <Image
              src={assets.contact.mobileScarab.src}
              alt={assets.contact.mobileScarab.alt}
              fill
              className="object-contain"
              sizes="320px"
            />
          </div>
          <div className="mt-10">
            <h2 className="mb-4 font-display text-2xl text-gold">HELP & FAQ</h2>
            <Accordion items={faqs} />
          </div>
        </div>

        {/* Desktop three columns */}
        <div className="relative hidden gap-10 lg:grid lg:grid-cols-[220px_1fr_320px]">
          <div className="relative pl-6">
            <div className="pointer-events-none absolute inset-y-0 left-0 w-[72px] opacity-50">
              <Image
                src={assets.contact.leftWall.src}
                alt=""
                fill
                className="object-cover"
                sizes="72px"
              />
            </div>
            <h2 className="relative font-display text-2xl text-gold">GET IN TOUCH</h2>
            <ul className="relative mt-8 space-y-4">
              {[
                { icon: "mail" as const, label: "Email", note: "Pending verification" },
                { icon: "instagram" as const, label: "Instagram", note: "Pending verification" },
                { icon: "tiktok" as const, label: "TikTok", note: "Pending verification" },
                { icon: "youtube" as const, label: "YouTube", note: "Pending verification" },
              ].map((row) => (
                <li
                  key={row.label}
                  className="flex items-center justify-between border-b border-border pb-3 text-sm text-muted"
                >
                  <span className="inline-flex items-center gap-3 text-gold">
                    <Icon name={row.icon} size={18} />
                    {row.label}
                  </span>
                  <span className="text-xs">{row.note}</span>
                </li>
              ))}
            </ul>
            <div className="relative mt-10">
              <p className="text-[11px] uppercase tracking-[0.18em] text-gold">
                OUR STUDIO
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Address, hours, and visit policy pending verification.
              </p>
            </div>
          </div>

          <div className="border-x border-border px-10">
            <h2 className="font-display text-2xl text-gold">CONTACT US</h2>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl text-gold">HELP & FAQ</h2>
            <p className="mt-2 text-[11px] uppercase tracking-[0.16em] text-gold-dark">
              COMMON QUESTIONS
            </p>
            <div className="mt-6">
              <Accordion items={faqs} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
