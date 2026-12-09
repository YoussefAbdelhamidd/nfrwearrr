import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { AccountShell } from "@/components/account/AccountShell";
import { ProfileForm } from "@/components/account/ProfileForm";
import { DEMO_FIRST_NAME } from "@/data/account";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your NFR profile.",
};

export default function AccountProfilePage() {
  return (
    <Suspense fallback={<p className="px-[var(--gutter)] py-16 text-sm text-fg-3">Loading…</p>}>
      <ProfilePage />
    </Suspense>
  );
}

async function ProfilePage() {
  await connection();
  const user = await getCurrentUser();
  const parts = (user?.name ?? `${DEMO_FIRST_NAME} Magdy`).trim().split(/\s+/);
  const firstName = parts[0] ?? DEMO_FIRST_NAME;
  const lastName = parts.slice(1).join(" ") || "Magdy";

  return (
    <AccountShell
      title="Profile"
      crumbs={[
        { label: "Home", href: "/" },
        { label: "Account", href: "/account" },
        { label: "Profile" },
      ]}
    >
      <ProfileForm
        firstName={firstName}
        lastName={lastName}
        email={user?.email ?? "ahmed@email.com"}
        phone={user?.phone ?? "+20 100 000 0000"}
        birthday={user?.birthday ?? ""}
        preferences={{
          drops: user?.preferences.drops ?? true,
          restockSms: user?.preferences.restock_sms ?? false,
          journal: user?.preferences.journal ?? true,
        }}
      />
    </AccountShell>
  );
}
