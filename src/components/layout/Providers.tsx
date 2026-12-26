"use client";

import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { SearchOverlay } from "@/components/search/SearchOverlay";
import { SitePopups } from "@/components/popups/SitePopups";
import { LanguageProvider } from "@/lib/i18n";

export function Providers({
  children,
  signedIn = false,
}: {
  children: React.ReactNode;
  signedIn?: boolean;
}) {
  return (
    <LanguageProvider>
    <CartProvider>
      {children}
      <CartDrawer />
      <SearchOverlay />
      <SitePopups signedIn={signedIn} />
    </CartProvider>
    </LanguageProvider>
  );
}
