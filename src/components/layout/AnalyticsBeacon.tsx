"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureAttributionFromUrl, track } from "@/lib/analytics";

/**
 * Page-view beacon. Consent is collected once, by the site-wide cookie banner
 * (components/popups/CookieBanner), which also records analytics consent.
 */
export function AnalyticsBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    captureAttributionFromUrl();
  }, []);

  useEffect(() => {
    void track("page_view", { path: pathname }, pathname);
  }, [pathname]);

  return null;
}
