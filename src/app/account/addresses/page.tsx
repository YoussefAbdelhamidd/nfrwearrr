import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { listAddresses } from "@/app/actions/addresses";
import { AccountShell } from "@/components/account/AccountShell";
import { AddressesClient } from "@/components/account/AddressesClient";
import { AccountSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = {
  title: "Addresses",
  description: "Manage your NFR shipping addresses.",
};

export default function AccountAddressesPage() {
  return (
    <Suspense fallback={<AccountSkeleton variant="list" />}>
      <AddressesPage />
    </Suspense>
  );
}

async function AddressesPage() {
  await connection();
  const addresses = await listAddresses();

  return (
    <AccountShell
      title="Addresses"
      crumbs={[
        { label: "Home", href: "/" },
        { label: "Account", href: "/account" },
        { label: "Addresses" },
      ]}
    >
      <AddressesClient initial={addresses} />
    </AccountShell>
  );
}
