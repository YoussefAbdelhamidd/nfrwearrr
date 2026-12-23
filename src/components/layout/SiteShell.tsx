import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { Atmosphere } from "@/components/ui/Atmosphere";
import { ChromeGate } from "./ChromeGate";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Providers } from "./Providers";
import { AnalyticsBeacon } from "./AnalyticsBeacon";
import { ImageShimmer } from "@/components/ui/ImageShimmer";
import { HeaderSkeleton } from "@/components/ui/Skeletons";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <ImageShimmer />
      <div className="relative flex min-h-full flex-1 flex-col">
        <Atmosphere />
        <div className="nfr-site-content flex min-h-full flex-1 flex-col">
          <Suspense
            fallback={
              <HeaderSkeleton />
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
