import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Admin sign in",
  description: "Sign in to the NFR admin dashboard.",
};

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="px-[var(--gutter)] py-16 text-sm text-fg-3">Loading sign in…</p>
      }
    >
      <AdminLoginForm searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminLoginForm({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <AuthShell
      eyebrow="Staff"
      title="Admin"
      description="Sign in with the admin email and password."
      footer={
        <p className="text-sm text-fg-3">
          Customer account?{" "}
          <Link href="/login" className="text-fg-1 underline underline-offset-4">
            Log in
          </Link>
        </p>
      }
    >
      <LoginForm mode="admin" next={next} />
    </AuthShell>
  );
}
