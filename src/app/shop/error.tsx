"use client";

import { RouteError } from "@/components/ui/RouteError";

export default function ShopError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <RouteError {...props} title="Shop unavailable" />;
}
