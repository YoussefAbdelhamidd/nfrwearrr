import { ClickSmoke } from "./ClickSmoke";

/**
 * The one fog system. Rendered once, by SiteShell, for every page:
 *   - a top band and a bottom band, pinned to the top and bottom of the page
 *     (not the viewport), plus the grain overlay;
 *   - the hero band, via <SmokeBand />, only inside a page's hero.
 *   - <ClickSmoke />: soft wisps puff out wherever the user taps/clicks.
 * Bands drift and breathe slowly (CSS only; still under prefers-reduced-motion).
 * Disabled under prefers-reduced-data via CSS.
 * Do not add smoke layers to individual sections.
 */

export function Atmosphere() {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden>
        <div className="nfr-smoke nfr-smoke-top" />
        <div className="nfr-smoke nfr-smoke-bottom" />
      </div>
      {/* Not inside the container above, so `overlay` blends with the page. */}
      <div className="nfr-grain-layer z-[3]" aria-hidden />
      <ClickSmoke />
    </>
  );
}

/** Hero smoke band (300px, 0.4). Use inside a hero image container only. */
export function SmokeBand({ className = "" }: { className?: string }) {
  return <div className={`nfr-smoke nfr-smoke-hero ${className}`.trim()} aria-hidden />;
}
