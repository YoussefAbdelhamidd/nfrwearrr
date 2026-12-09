import { redirect } from "next/navigation";
import { adminDashboardUrl } from "@/lib/admin";

export default function AdminHomePage() {
  redirect(adminDashboardUrl());
}
