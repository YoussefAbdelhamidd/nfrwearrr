import { redirect } from "next/navigation";
import { adminLoginUrl } from "@/lib/admin";

export default function AdminLoginPage() {
  redirect(adminLoginUrl());
}
