import type { Metadata } from "next";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = { robots: NOINDEX_ROBOTS };

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser, readToken } from "@/lib/session";
import { AccountSkeleton } from "@/components/ui/Skeletons";

/**
 * Account pages need a session. `src/proxy.ts` redirects visitors with no
 * cookie to /login?next=<path>; this layout also rejects a cookie the server
 * no longer accepts and clears it via `/api/auth/clear` so login cannot loop.
 */
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <AccountGate>{children}</AccountGate>
    </Suspense>
  );
}

async function AccountGate({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    const token = await readToken();
    if (token) {
      redirect("/api/auth/clear?next=/account");
    }
    redirect("/login?next=%2Faccount");
  }
  return <>{children}</>;
}
