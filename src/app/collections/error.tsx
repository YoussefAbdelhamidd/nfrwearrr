"use client";

import { RouteError } from "@/components/ui/RouteError";

export default function CollectionsError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <RouteError {...props} title="Collections unavailable" />;
}
