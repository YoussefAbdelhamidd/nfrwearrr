import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Providers } from "./Providers";
import { AnalyticsBeacon } from "./AnalyticsBeacon";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <Suspense fallback={<div className="h-16 border-b border-border bg-background lg:h-[72px]" />}>
        <AuthedHeader />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
      <Suspense fallback={null}>
        <AnalyticsBeacon />
      </Suspense>
    </Providers>
  );
}

async function AuthedHeader() {
  const user = await getCurrentUser();
  return <Header user={user} />;
}
