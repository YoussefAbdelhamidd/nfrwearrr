import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = {
  title: "Password reset",
};

export default function ResetSuccessPage() {
  return (
    <AuthShell
      title="PASSWORD RESET"
      description="Your password has been updated. You can sign in with your new credentials."
    >
      <Button href="/login" variant="filled" className="w-full">
        SIGN IN
        <Icon name="arrow-right" size={16} />
      </Button>
    </AuthShell>
  );
}
