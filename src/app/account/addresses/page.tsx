import type { Metadata } from "next";
import { AccountShell } from "@/components/account/AccountShell";
import { AddressesClient } from "@/components/account/AddressesClient";

export const metadata: Metadata = {
  title: "Addresses",
  description: "Manage your NFR shipping addresses.",
};

export default function AccountAddressesPage() {
  return (
    <AccountShell
      title="Addresses"
      crumbs={[
        { label: "Home", href: "/" },
        { label: "Account", href: "/account" },
        { label: "Addresses" },
      ]}
    >
      <AddressesClient />
    </AccountShell>
  );
}
