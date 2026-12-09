import type { Metadata } from "next";
import { AccountShell } from "@/components/account/AccountShell";
import { PasswordForm } from "@/components/account/PasswordForm";

export const metadata: Metadata = {
  title: "Change password",
  description: "Update your NFR password.",
};

export default function AccountPasswordPage() {
  return (
    <AccountShell
      title="Change password"
      crumbs={[
        { label: "Home", href: "/" },
        { label: "Account", href: "/account" },
        { label: "Password" },
      ]}
    >
      <PasswordForm />
    </AccountShell>
  );
}
