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
    <Suspense fallback={<p className="px-5 py-16 text-sm text-muted">Loading sign in…</p>}>
      <AdminLoginForm searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminLoginForm({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell title="ADMIN" description="Sign in with the admin email and password.">
      <LoginForm mode="admin" next={next} />
      <p className="mt-6 text-sm text-muted">
        Customer account?{" "}
        <Link href="/login" className="text-gold underline-offset-4 hover:underline">
          Sign in with phone
        </Link>
      </p>
    </AuthShell>
  );
}
