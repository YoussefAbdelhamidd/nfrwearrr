import { Header } from "./Header";
import { Footer } from "./Footer";
import { Providers } from "./Providers";
import { AnalyticsBeacon } from "./AnalyticsBeacon";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <AnalyticsBeacon />
    </Providers>
  );
}
