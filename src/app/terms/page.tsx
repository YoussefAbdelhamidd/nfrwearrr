import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="font-display text-4xl text-gold">Terms & Conditions</h1>
      <p className="mt-6 text-muted">
        Placeholder page. Replace with verified legal copy before launch.
      </p>
    </div>
  );
}
