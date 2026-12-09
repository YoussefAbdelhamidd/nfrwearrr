import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Sign up",
  description: "Join the NFR inner circle.",
};

export default function SignupPage() {
  return (
    <AuthShell
      eyebrow="Join the inner circle"
      title="Sign up"
      footer={
        <p className="text-sm text-fg-3">
          Already have an account?{" "}
          <Link href="/login" className="text-fg-1 underline underline-offset-4">
            Log in
          </Link>
        </p>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}
