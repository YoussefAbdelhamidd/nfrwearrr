import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

/**
 * Account pages need a session. `src/proxy.ts` redirects visitors with no
 * cookie to /login?next=<path>; this layout also rejects a cookie the server
 * no longer accepts, so no account content renders for signed-out visitors.
 */
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="px-[var(--gutter)] py-16 text-sm text-fg-3">Loading…</p>}>
      <AccountGate>{children}</AccountGate>
    </Suspense>
  );
}

async function AccountGate({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Faccount");
  return <>{children}</>;
}
