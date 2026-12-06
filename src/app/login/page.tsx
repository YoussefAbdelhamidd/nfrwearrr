import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your NFR account.",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="WELCOME BACK"
      description="Enter the house of NFR. Sign in to your account."
    >
      <LoginForm />
      <p className="mt-6 text-sm text-muted">
        New to NFR?{" "}
        <Link href="/signup" className="text-gold underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
      <p className="mt-4 text-xs text-muted">
        Auth UI only — connect your identity provider before production.
      </p>
    </AuthShell>
  );
}
