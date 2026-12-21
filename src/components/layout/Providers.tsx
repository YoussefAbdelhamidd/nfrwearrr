"use client";

import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { SearchOverlay } from "@/components/search/SearchOverlay";
import { SitePopups } from "@/components/popups/SitePopups";
import { LanguageProvider } from "@/lib/i18n";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
    <CartProvider>
      {children}
      <CartDrawer />
      <SearchOverlay />
      <SitePopups />
    </CartProvider>
    </LanguageProvider>
  );
}
