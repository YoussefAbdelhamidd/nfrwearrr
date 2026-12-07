"use client";

import { RouteError } from "@/components/ui/RouteError";

export default function ArticleError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <RouteError {...props} title="Story unavailable" />;
}