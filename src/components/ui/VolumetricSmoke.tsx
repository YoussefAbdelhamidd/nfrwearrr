"use client";

import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { SmokeScene } from "react-smoke";
import * as THREE from "three";
import type { ThreeAxisValue } from "react-smoke";

/**
 * Volumetric smoke scene built on the open-source `react-smoke` package
 * (Three.js + React Three Fiber). Loaded client-side only by SmokeCanvas.
 *
 * Look: react-smoke's default smoke-puff texture on large, slowly rotating
 * planes lit by the scene's directional + ambient lights, tinted cool
 * silver. The planes overlap in depth, so the result reads as soft,
 * billowing volumetric smoke rather than drawn lines.
 *
 * Click: a tap/click anywhere sends a gentle gust of wind away from the
 * pointer through the smoke, which eases back to the calm ambient drift.
 */

const SILVER = "#cfd3da";

type Wind = { dir: ThreeAxisValue; strength: ThreeAxisValue };

const AMBIENT_WIND: Wind = { dir: [1, 0.25, 0], strength: [1.1, 1.1, 0] };

class SmokeErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    /* Decorative layer: swallow WebGL/runtime errors silently. */
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export default function VolumetricSmoke() {
  // Client-only component (loaded with ssr: false), so capabilities can be
  // read lazily on first render instead of via setState inside an effect.
  const [supported] = useState<boolean>(() => hasWebGL());
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [reducedData, setReducedData] = useState(
    () => window.matchMedia("(prefers-reduced-data: reduce)").matches,
  );
  const [hidden, setHidden] = useState(() => document.hidden);
  const [wind, setWind] = useState<Wind>(AMBIENT_WIND);
  const decayTimer = useRef<number | null>(null);
  const resetTimer = useRef<number | null>(null);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rd = window.matchMedia("(prefers-reduced-data: reduce)");
    const apply = () => {
      setReducedMotion(rm.matches);
      setReducedData(rd.matches);
    };
    const onVis = () => setHidden(document.hidden);
    rm.addEventListener("change", apply);
    rd.addEventListener("change", apply);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      rm.removeEventListener("change", apply);
      rd.removeEventListener("change", apply);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const onPointerDown = useCallback(
    (e: PointerEvent) => {
      if (reducedMotion || reducedData) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      // Gust blows from the pointer toward the far side of the screen.
      let dx = 0.5 - e.clientX / w;
      let dy = e.clientY / h - 0.5;
      const len = Math.hypot(dx, dy);
      if (len < 0.08) {
        dx = 0;
        dy = 1; // centre taps: lift the smoke upward
      } else {
        dx /= len;
        dy /= len;
      }
      const el = e.target instanceof Element ? e.target : null;
      const boost = el?.closest("a,button,[role=button],input,select,textarea,summary,label")
        ? 7
        : 5;
      setWind({ dir: [dx, dy, 0], strength: [boost, boost, 0] });
      if (decayTimer.current) window.clearTimeout(decayTimer.current);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      decayTimer.current = window.setTimeout(() => {
        setWind({ dir: [dx, dy, 0], strength: [boost * 0.4, boost * 0.4, 0] });
      }, 650);
      resetTimer.current = window.setTimeout(() => setWind(AMBIENT_WIND), 1500);
    },
    [reducedMotion, reducedData],
  );

  useEffect(() => {
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      if (decayTimer.current) window.clearTimeout(decayTimer.current);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, [onPointerDown]);

  const color = useMemo(() => new THREE.Color(SILVER), []);

  if (supported !== true || reducedData) return null;

  const mobile = typeof window !== "undefined" && window.innerWidth < 768;

  return (
    <div className="nfr-smoke-canvas" aria-hidden>
      <SmokeErrorBoundary>
        <SmokeScene
          frameloop={reducedMotion || hidden ? "demand" : "always"}
          dpr={mobile ? [1, 1.25] : [1, 1.5]}
          gl={{ antialias: false, alpha: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: false }}
          style={{ pointerEvents: "none", width: "100%", height: "100%" }}
          camera={{ fov: 60, position: [0, 0, 500], far: 6000 }}
          smoke={{
            color,
            density: mobile ? 42 : 56,
            opacity: 0.55,
            size: [600, 600, 600],
            enableRotation: true,
            rotation: [0, 0, reducedMotion ? 0 : 0.06],
            enableWind: !reducedMotion,
            windDirection: wind.dir,
            windStrength: wind.strength,
            enableTurbulence: !reducedMotion,
            turbulenceStrength: [0.012, 0.012, 0],
            maxVelocity: [26, 26, 0],
          }}
        />
      </SmokeErrorBoundary>
    </div>
  );
}
