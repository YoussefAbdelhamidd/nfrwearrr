"use client";

import { RouteError } from "@/components/ui/RouteError";

export default function JournalError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <RouteError {...props} title="Journal unavailable" />;
}
