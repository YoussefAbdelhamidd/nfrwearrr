import { redirect } from "next/navigation";
import { adminDashboardUrl } from "@/lib/admin";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  void children;
  redirect(adminDashboardUrl());
}
