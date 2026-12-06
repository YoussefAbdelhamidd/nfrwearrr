import type { Metadata } from "next";
import { ShopClient } from "@/components/shop/ShopClient";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop NFR — modern streetwear inspired by Kemet.",
};

export default function ShopPage() {
  return <ShopClient />;
}
