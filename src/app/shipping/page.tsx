import type { Metadata } from "next";

export const metadata: Metadata = { title: "Shipping & Returns" };

export default function ShippingPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="font-display text-4xl text-gold">Shipping & Returns</h1>
      <p className="mt-6 text-muted">
        Placeholder page. Publish verified shipping regions, timelines, and return
        policy before launch.
      </p>
    </div>
  );
}
