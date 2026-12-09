"use client";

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
      <h1 className="font-display text-3xl text-gold">{title}</h1>
      <p className="mt-3 text-sm text-muted">{error.message}</p>
      <button type="button" onClick={reset} className="mt-6 text-sm uppercase tracking-wider text-gold">
        Try again
      </button>
    </div>
  );
}
