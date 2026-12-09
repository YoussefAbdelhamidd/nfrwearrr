import { redirect } from "next/navigation";
import { adminDashboardUrl } from "@/lib/admin";

export default function AdminProductPage() {
  redirect(`${adminDashboardUrl()}/products`);
}
