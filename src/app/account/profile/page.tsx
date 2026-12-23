import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { AccountShell } from "@/components/account/AccountShell";
import { ProfileForm } from "@/components/account/ProfileForm";
import { splitName } from "@/data/account";
import { getCurrentUser } from "@/lib/session";
import { AccountSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your NFR profile.",
};

export default function AccountProfilePage() {
  return (
    <Suspense fallback={<AccountSkeleton variant="form" />}>
      <ProfilePage />
    </Suspense>
  );
}

async function ProfilePage() {
  await connection();
  const user = await getCurrentUser();
  // Real values from GET /api/user only. Empty when the account has no value yet.
  const { first: firstName, last: lastName } = splitName(user?.name);

  return (
    <AccountShell
      title="Profile"
      crumbs={[
        { label: "Home", href: "/" },
        { label: "Account", href: "/account" },
        { label: "Profile" },
      ]}
      mobileBack={{ label: "Account", href: "/account" }}
      hideNavOnMobile
    >
      <ProfileForm
        firstName={firstName}
        lastName={lastName}
        email={user?.email ?? ""}
        emailVerified={user?.emailVerified ?? false}
        phone={user?.phone ?? ""}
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
