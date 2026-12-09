"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  captureAttributionFromUrl,
  getConsent,
  setConsent,
  track,
} from "@/lib/analytics";

export function AnalyticsBeacon() {
  const pathname = usePathname();
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    captureAttributionFromUrl();
    const timer = window.setTimeout(() => {
      setShowBanner(getConsent() === "unknown");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    void track("page_view", { path: pathname }, pathname);
  }, [pathname]);

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-[70] mx-auto max-w-lg border border-border bg-surface/95 p-4 text-sm text-muted shadow-lg backdrop-blur md:left-auto">
      <p className="text-xs leading-relaxed">
        NFR uses first-party analytics to improve the shop. No ads pixels until you opt in.
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          className="min-h-10 flex-1 border border-gold bg-gold px-3 text-[11px] uppercase tracking-[0.14em] text-background"
          onClick={() => {
            setConsent("granted");
            setShowBanner(false);
            void track("consent_granted");
          }}
        >
          Accept
        </button>
        <button
          type="button"
          className="min-h-10 flex-1 border border-border px-3 text-[11px] uppercase tracking-[0.14em] text-gold"
          onClick={() => {
            setConsent("denied");
            setShowBanner(false);
          }}
        >
          Decline
        </button>
      </div>
    </div>
  );
}
