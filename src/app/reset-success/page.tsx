import type { Metadata } from "next";
import { NOINDEX_ROBOTS } from "@/lib/seo";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  robots: NOINDEX_ROBOTS,
  title: "Password updated",
};

export default function ResetSuccessPage() {
  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Password updated"
      description="Your password has been updated. You can sign in with your new credentials."
    >
      <Button href="/login" variant="primary" className="w-full">
        Log in
      </Button>
    </AuthShell>
  );
}
