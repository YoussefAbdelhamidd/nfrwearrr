import { cn } from "@/lib/cn";

/**
 * NFR shimmer primitives — luxury monochrome loading states.
 * Styling lives in globals.css (.nfr-shimmer*). Server-safe (no hooks).
 */

type DivProps = React.HTMLAttributes<HTMLDivElement>;

/** Rectangular skeleton block. Size it with className (h-*, w-*, aspect-*). */
export function Shimmer({ className, ...rest }: DivProps) {
  return <div aria-hidden className={cn("nfr-shimmer", className)} {...rest} />;
}

/** One or more skeleton text lines. The last line is shorter for a natural look. */
export function ShimmerText({
  lines = 1,
  className,
  lineClassName,
  widths,
}: {
  lines?: number;
  className?: string;
  lineClassName?: string;
  widths?: string[];
}) {
  return (
    <div aria-hidden className={cn("space-y-2.5", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <span
          key={i}
          className={cn("nfr-shimmer-text", lineClassName)}
          style={{
            width:
              widths?.[i] ??
              (lines > 1 && i === lines - 1 ? "62%" : `${100 - ((i * 7) % 14)}%`),
          }}
        />
      ))}
    </div>
  );
}

/** Image-shaped placeholder (defaults to the 3:4 product ratio). */
export function ShimmerImage({
  className,
  ratio = "aspect-[3/4]",
  ...rest
}: DivProps & { ratio?: string }) {
  return <div aria-hidden className={cn("nfr-shimmer-image w-full", ratio, className)} {...rest} />;
}

/** Skeleton stand-in for a button / control. */
export function ShimmerButton({ className, ...rest }: DivProps) {
  return <div aria-hidden className={cn("nfr-shimmer h-12 w-40 border border-line", className)} {...rest} />;
}

/** Skeleton stand-in for a form field (label + input). */
export function ShimmerField({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("space-y-2", className)}>
      <span className="nfr-shimmer-text block w-24" />
      <div className="nfr-shimmer h-12 w-full border border-line" />
    </div>
  );
}

/** Product-card skeleton matching <ProductCard />. */
export function ShimmerProductCard({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("block", className)}>
      <div className="nfr-shimmer-image aspect-[3/4] w-full" />
      <div className="mt-3 space-y-2">
        <span className="nfr-shimmer-text block w-3/4" />
        <span className="nfr-shimmer-text block w-1/3" />
      </div>
    </div>
  );
}

export function ShimmerProductGrid({
  count = 8,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn("grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4", className)}
    >
      {Array.from({ length: count }).map((_, i) => (
        <ShimmerProductCard key={i} />
      ))}
    </div>
  );
}

/**
 * Wraps content that is loading: adds a sweeping shimmer overlay and marks
 * the region busy for assistive tech.
 */
export function ShimmerOverlay({
  loading = true,
  className,
  children,
}: {
  loading?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(loading && "nfr-shimmer-overlay", className)}
      aria-busy={loading || undefined}
    >
      {children}
    </div>
  );
}

/** Accessible wrapper for route/section loading states. */
export function LoadingRegion({
  label = "Loading",
  className,
  children,
}: {
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn("nfr-loading-root", className)}
    >
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
