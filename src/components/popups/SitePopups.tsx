"use client";

import { useEffect, useState } from "react";
import { CookieBanner } from "./CookieBanner";
import { CookiePrefsModal } from "./CookiePrefsModal";
import { SignupOfferModal } from "./SignupOfferModal";
import { PromoRevealModal } from "./PromoRevealModal";

export function SitePopups({ signedIn = false }: { signedIn?: boolean }) {
  const [prefsOpen, setPrefsOpen] = useState(false);

  useEffect(() => {
    const open = () => setPrefsOpen(true);
    window.addEventListener("nfr-open-cookie-prefs", open);
    return () => window.removeEventListener("nfr-open-cookie-prefs", open);
  }, []);

  return (
    <>
      <CookieBanner onPreferences={() => setPrefsOpen(true)} />
      <CookiePrefsModal open={prefsOpen} onClose={() => setPrefsOpen(false)} />
      <SignupOfferModal signedIn={signedIn} />
      <PromoRevealModal />
    </>
  );
}

/** Footer / legal can call this to open cookie preferences. */
export function openCookiePreferences() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("nfr-open-cookie-prefs"));
  }
}
