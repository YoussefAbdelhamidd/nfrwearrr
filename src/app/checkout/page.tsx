import type { Metadata } from "next";
import { NOINDEX_ROBOTS } from "@/lib/seo";
import { Suspense } from "react";
import { getDefaultShippingAddress } from "@/app/actions/addresses";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { CheckoutChrome } from "@/components/checkout/CheckoutChrome";
import { getCurrentUser } from "@/lib/session";
import { CheckoutSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = {
  robots: NOINDEX_ROBOTS,
  title: "Checkout",
  description: "Secure NFR checkout.",
};

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <CheckoutChrome step={1}>
          <CheckoutSkeleton />
        </CheckoutChrome>
      }
    >
      <CheckoutGate />
    </Suspense>
  );
}

async function CheckoutGate() {
  const user = await getCurrentUser();
  const savedAddress = user ? await getDefaultShippingAddress() : null;

  return (
    <CheckoutClient
      user={
        user
          ? {
              name: user.name,
              email: user.email,
              phone: user.phone,
            }
          : null
      }
      savedAddress={savedAddress}
    />
  );
}
