"use client";

import { useEffect, useState } from "react";
import { CookieBanner } from "./CookieBanner";
import { CookiePrefsModal } from "./CookiePrefsModal";
import { NewsletterModal } from "./NewsletterModal";

export function SitePopups() {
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
      <NewsletterModal />
    </>
  );
}

/** Footer / legal can call this to open cookie preferences. */
export function openCookiePreferences() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("nfr-open-cookie-prefs"));
  }
}
