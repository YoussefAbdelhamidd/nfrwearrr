import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Secure NFR checkout.",
};

export default async function CheckoutPage() {
  const user = await getCurrentUser();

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
    />
  );
}
