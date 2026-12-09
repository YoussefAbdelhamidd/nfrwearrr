import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { Atmosphere } from "@/components/ui/Atmosphere";
import { ChromeGate } from "./ChromeGate";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Providers } from "./Providers";
import { AnalyticsBeacon } from "./AnalyticsBeacon";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <div className="relative flex min-h-full flex-1 flex-col">
        <Atmosphere />
        <div className="relative z-[2] flex min-h-full flex-1 flex-col">
          <Suspense
            fallback={
              <div className="border-b border-line bg-ink-1000">
                <div className="h-9" />
                <div className="h-16 lg:h-[72px]" />
              </div>
            }
          >
            <ChromeGate>
              <AuthedHeader />
            </ChromeGate>
          </Suspense>
          <main className="flex-1">{children}</main>
          <Suspense fallback={null}>
            <ChromeGate hideOnAuth>
              <Footer />
            </ChromeGate>
          </Suspense>
        </div>
      </div>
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
