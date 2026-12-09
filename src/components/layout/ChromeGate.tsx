"use client";

import { usePathname } from "next/navigation";

/** Renders children except on focused checkout routes (own chrome). */
export function ChromeGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/checkout")) return null;
  return <>{children}</>;
}
