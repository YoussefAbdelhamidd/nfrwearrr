"use client";

import dynamic from "next/dynamic";

/**
 * Site smoke — volumetric smoke rendered by the open-source `react-smoke`
 * library (Three.js / React Three Fiber), on one fixed layer that sits
 * BEHIND every site component (see .nfr-smoke-canvas in globals.css).
 *
 * The 3D scene is loaded client-side only (`ssr: false`) so three.js never
 * runs during SSR and there are no hydration mismatches.
 *
 * Click/tap anywhere sends a gentle gust through the smoke.
 * Decorative only: fixed, aria-hidden, pointer-events: none. prefers-reduced-motion
 * holds the smoke still; prefers-reduced-data hides it (CSS) and skips loading it.
 * Devices without WebGL simply show the black background.
 */
const VolumetricSmoke = dynamic(() => import("./VolumetricSmoke"), {
  ssr: false,
  loading: () => null,
});

export function SmokeCanvas() {
  return <VolumetricSmoke />;
}
