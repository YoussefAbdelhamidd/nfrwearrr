import type { Metadata } from "next";
import { ShopClient } from "@/components/shop/ShopClient";

export const metadata: Metadata = {
  title: "Collections",
  description: "Explore NFR collections — Kemet essentials and more.",
};

export default function CollectionsPage() {
  return <ShopClient />;
}
