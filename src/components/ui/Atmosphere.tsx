/** Fixed smoke bands + grain. Disabled under prefers-reduced-data via CSS. */
export function Atmosphere() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden" aria-hidden>
      <div className="nfr-smoke nfr-smoke-top" />
      <div className="nfr-smoke nfr-smoke-bottom" />
      <div className="nfr-grain-layer" />
    </div>
  );
}

type SmokeBandProps = {
  variant?: "top" | "bottom" | "hero";
  className?: string;
};

/** Local smoke band for heroes / footers (static image only). */
export function SmokeBand({ variant = "hero", className = "" }: SmokeBandProps) {
  return (
    <div
      className={`nfr-smoke nfr-smoke-${variant} ${className}`.trim()}
      aria-hidden
    />
  );
}
