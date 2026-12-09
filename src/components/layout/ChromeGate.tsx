"use client";

import { usePathname } from "next/navigation";
import { isAuthRoute } from "@/lib/chrome";

/**
 * Renders children except on focused routes that carry their own chrome:
 * checkout (everything hidden) and the auth pages (`hideOnAuth`, e.g. footer).
 */
export function ChromeGate({
  children,
  hideOnAuth = false,
}: {
  children: React.ReactNode;
  hideOnAuth?: boolean;
}) {
  const pathname = usePathname();
  if (pathname.startsWith("/checkout")) return null;
  if (hideOnAuth && isAuthRoute(pathname)) return null;
  return <>{children}</>;
}
