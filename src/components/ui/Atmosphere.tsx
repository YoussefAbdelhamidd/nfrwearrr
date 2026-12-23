import { SmokeCanvas } from "./SmokeCanvas";

/**
 * The one fog system. Rendered once, by SiteShell, for every page:
 *   - <SmokeCanvas />: live procedural smoke (top, bottom and hero atmosphere)
 *     plus the click/tap smoke wisps, drawn on one fixed canvas behind the
 *     page content;
 *   - the grain overlay.
 * The old static smoke-image bands are no longer rendered.
 * Smoke is hidden under prefers-reduced-data and held still under
 * prefers-reduced-motion.
 * Do not add smoke layers to individual sections.
 */
export function Atmosphere() {
  return (
    <>
      <SmokeCanvas />
      {/* Grain blends with the page via `overlay`. */}
      <div className="nfr-grain-layer z-[3]" aria-hidden />
    </>
  );
}

/**
 * Hero smoke band marker. The hero smoke is now drawn procedurally by
 * <SmokeCanvas />, so this renders nothing; kept so page imports stay valid.
 */
export function SmokeBand(_props: { className?: string }) {
  void _props;
  return null;
}
