import type { Metadata } from "next";
import { NOINDEX_ROBOTS } from "@/lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/session";
import { AuthFormSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = {
  robots: NOINDEX_ROBOTS,
  title: "Log in",
  description: "Welcome back to NFR.",
};

type Props = { searchParams: Promise<{ next?: string }> };

export default function LoginPage(props: Props) {
  return (
    <Suspense
      fallback={
        <AuthShell eyebrow="Welcome back" title="Log in">
          <AuthFormSkeleton />
        </AuthShell>
      }
    >
      <LoginContent {...props} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: Props) {
  const { next } = await searchParams;
  const safeNext =
    next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/login")
      ? next
      : undefined;

  const user = await getCurrentUser();
  if (user) {
    redirect(safeNext || (user.role === "admin" ? "/admin" : "/account"));
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Log in"
      footer={
        <p className="text-sm text-fg-3">
          New to NFR?{" "}
          <Link href="/signup" className="text-fg-1 underline underline-offset-4">
            Create an account
          </Link>
          <span className="mx-2 text-fg-disabled">·</span>
          <Link href="/admin/login" className="text-fg-2 hover:text-fg-1">
            Admin
          </Link>
        </p>
      }
    >
      <LoginForm next={safeNext} />
    </AuthShell>
  );
}
