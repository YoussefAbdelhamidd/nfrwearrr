import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { getProducts } from "@/lib/catalog-data";
import { categoriesWithProducts, type ShopCategoryLink } from "@/lib/shop-categories";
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
              <StockedFooter />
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

async function stockedCategories(): Promise<ShopCategoryLink[]> {
  const products = await getProducts().catch(() => []);
  return categoriesWithProducts(products);
}

async function AuthedHeader() {
  const [user, categories] = await Promise.all([getCurrentUser(), stockedCategories()]);
  return <Header user={user} categories={categories} />;
}

async function StockedFooter() {
  const categories = await stockedCategories();
  return <Footer categories={categories} />;
}
