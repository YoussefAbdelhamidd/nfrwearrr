"use client";

import { Button } from "@/components/ui/Button";

export function RouteError({
  error,
  reset,
  title = "Something went wrong",
}: {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
}) {
  return (
    <div className="mx-auto max-w-lg px-5 py-20 text-center">
      <p className="nfr-label text-fg-3">Error</p>
      <h1 className="font-display nfr-display-s mt-4 text-glow">{title}</h1>
      <p className="mt-4 text-sm leading-relaxed text-fg-2">{error.message}</p>
      <Button type="button" onClick={reset} className="mt-8" variant="secondary">
        Try again
      </Button>
    </div>
  );
}
