import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/actions/auth";
import { adminGate } from "@/lib/auth";
import { getCurrentUser } from "@/lib/session";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="px-5 py-16 text-sm text-muted">Checking access…</p>}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const gate = adminGate(user);
  if (gate === "anonymous") redirect("/admin/login");
  if (gate === "forbidden") {
    return (
      <div className="mx-auto max-w-lg px-5 py-16">
        <h1 className="font-display text-3xl text-fg-1">Admin only</h1>
        <p className="mt-3 text-sm text-muted">This account cannot open the dashboard.</p>
        <Link href="/" className="mt-6 inline-block text-sm text-fg-1">
          Back to the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-fg-1">NFR admin</p>
          <h1 className="font-display text-4xl text-fg-1">Products</h1>
        </div>
        <form action={signOut}>
          <button type="submit" className="text-sm uppercase tracking-wider text-fg-1">
            Sign out
          </button>
        </form>
      </div>
      {children}
    </div>
  );
}
