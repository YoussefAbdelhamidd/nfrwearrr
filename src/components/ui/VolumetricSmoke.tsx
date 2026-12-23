"use client";

import {
  Component,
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
 * Stability: every array/object prop handed to <SmokeScene> is a stable,
 * memoised reference, and bounds are passed explicitly. react-smoke's
 * <Smoke> re-randomises particle positions / velocities / rotations in
 * effects keyed on those array identities (and on its inline default
 * bounds), so a fresh array on re-render would make the smoke jump.
 * With stable props, React never re-renders the scene after mount.
 *
 * Interaction: driven entirely outside React by mutating the wind arrays
 * in place; react-smoke reads windDirection/windStrength every frame, so
 * the flow can be eased continuously without any re-render:
 *   - pointer / touch movement gently nudges the smoke's drift in the
 *     direction of motion (low gain, heavy smoothing, soft inertia);
 *   - a real click / tap (not the start of a scroll) adds a soft gust
 *     that eases in over ~0.35s and settles back over ~2s.
 *
 * Scroll stability: the layer is sized to the large viewport (100lvh) and
 * its pixel height is locked in JS, so mobile browser-chrome show/hide
 * while scrolling never resizes (and clears) the WebGL canvas. The R3F
 * resize observer ignores scroll events.
 */

const SILVER = "#cfd3da";


const AMBIENT_DIR_X = 1;
const AMBIENT_DIR_Y = 0.25;
const AMBIENT_STRENGTH = 1.1;
const AMBIENT_LEN = Math.hypot(AMBIENT_DIR_X, AMBIENT_DIR_Y);
const AMBIENT_VX = (AMBIENT_DIR_X / AMBIENT_LEN) * AMBIENT_STRENGTH;
const AMBIENT_VY = (AMBIENT_DIR_Y / AMBIENT_LEN) * AMBIENT_STRENGTH;

// Module-level wind vectors shared with react-smoke. They keep one identity
// for the lifetime of the page and are mutated in place by the interaction
// loop (react-smoke reads them every frame), so interaction never triggers a
// React render.
const SHARED_WIND: { dir: ThreeAxisValue; strength: ThreeAxisValue } = {
  dir: [AMBIENT_DIR_X / AMBIENT_LEN, AMBIENT_DIR_Y / AMBIENT_LEN, 0],
  strength: [AMBIENT_STRENGTH, AMBIENT_STRENGTH, 0],
};

// Interaction tuning (world units; ambient wind strength is 1.1).
const NUDGE_GAIN_MOUSE = 0.0045; // wind added per px of pointer travel
const NUDGE_GAIN_TOUCH = 0.0028; // lower gain for touch drags / scroll swipes
const NUDGE_MAX = 1.1; // cap on the drift nudge
const NUDGE_FOLLOW = 2.2; // 1/s, how quickly the flow follows the nudge
const NUDGE_DECAY = 1.3; // 1/s, how quickly the nudge settles back
const FLOW_FOLLOW = 2.6; // 1/s, overall easing of the applied wind
const GUST_STRENGTH = 2.0;
const GUST_ATTACK = 0.35; // s, smooth ease-in
const GUST_RELEASE = 1.9; // s, exponential ease-out
const TAP_MAX_MOVE = 12; // px
const TAP_MAX_TIME = 450; // ms

const RESIZE = { scroll: false, debounce: { scroll: 0, resize: 150 } } as const;
const DPR: [number, number] = [1, 1.5];
const GL = {
  antialias: false,
  alpha: false,
  powerPreference: "low-power" as const,
  failIfMajorPerformanceCaveat: false,
};
const CANVAS_STYLE = { pointerEvents: "none", width: "100%", height: "100%" } as const;
const CAMERA = { fov: 60, position: [0, 0, 1100] as [number, number, number], far: 6000 };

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

/** Height of the large viewport (lvh), falling back to innerHeight. */
function largeViewportHeight(): number {
  let h = window.innerHeight;
  try {
    const probe = document.createElement("div");
    probe.style.cssText =
      "position:fixed;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none";
    document.documentElement.appendChild(probe);
    const measured = probe.getBoundingClientRect().height;
    probe.remove();
    if (measured > 0) h = Math.max(h, measured);
  } catch {
    /* ignore */
  }
  return Math.round(h);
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
  const [mobile] = useState(() => window.innerWidth < 768);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Stable prop references (see "Stability" above). Never recreated.
  const color = useMemo(() => new THREE.Color(SILVER), []);
  // Wind arrays are mutated in place by the interaction loop; react-smoke
  // reads them every frame. Refs keep the same array identity forever.
  const smokeProps = useMemo(
    () => ({
      color,
      density: mobile ? 27 : 36,
      opacity: 0.5,
      size: [540, 540, 540] as ThreeAxisValue,
      minBounds: [-800, -800, -800] as ThreeAxisValue,
      maxBounds: [800, 800, 150] as ThreeAxisValue,
      enableRotation: true,
      rotation: [0, 0, reducedMotion ? 0 : 0.06] as ThreeAxisValue,
      enableWind: !reducedMotion,
      windDirection: SHARED_WIND.dir,
      windStrength: SHARED_WIND.strength,
      enableTurbulence: !reducedMotion,
      turbulenceStrength: [0.012, 0.012, 0] as ThreeAxisValue,
      maxVelocity: [26, 26, 0] as ThreeAxisValue,
    }),
    [color, mobile, reducedMotion],
  );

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

  // Lock the layer height so mobile browser chrome showing/hiding during
  // scroll (small vertical viewport changes) never resizes the canvas.
  const active = supported === true && !reducedData;
  useEffect(() => {
    const el = containerRef.current;
    if (!active || !el) return;
    let lockedW = window.innerWidth;
    let lockedH = largeViewportHeight();
    el.style.height = `${lockedH}px`;

    const relock = () => {
      lockedW = window.innerWidth;
      lockedH = largeViewportHeight();
      el.style.height = `${lockedH}px`;
    };
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w !== lockedW) {
        relock(); // width change (desktop resize, rotation, split view)
      } else if (h - lockedH > 160 || lockedH - h > 160 + 120) {
        // Large height jump with same width: treat as a real layout change,
        // not browser-chrome movement.
        relock();
      }
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", relock);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", relock);
    };
  }, [active]);

  // Smooth interaction, fully outside React (no state updates).
  const interactive = active && !reducedMotion;
  useEffect(() => {
    if (!interactive) {
      SHARED_WIND.dir[0] = AMBIENT_DIR_X / AMBIENT_LEN;
      SHARED_WIND.dir[1] = AMBIENT_DIR_Y / AMBIENT_LEN;
      SHARED_WIND.strength[0] = AMBIENT_STRENGTH;
      SHARED_WIND.strength[1] = AMBIENT_STRENGTH;
      return;
    }

    let nudgeX = 0;
    let nudgeY = 0;
    let smoothNudgeX = 0;
    let smoothNudgeY = 0;
    let flowX = AMBIENT_VX;
    let flowY = AMBIENT_VY;

    let lastX = 0;
    let lastY = 0;
    let hasLast = false;
    let lastMoveT = 0;

    type Press = { id: number; x: number; y: number; t: number; moved: number; type: string };
    let press: Press | null = null;
    let gustStart = -1;
    let gustX = 0;
    let gustY = 1;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      press = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        t: performance.now(),
        moved: 0,
        type: e.pointerType,
      };
      lastX = e.clientX;
      lastY = e.clientY;
      hasLast = true;
    };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (press && e.pointerId === press.id) {
        press.moved = Math.max(
          press.moved,
          Math.hypot(e.clientX - press.x, e.clientY - press.y),
        );
      }
      // Touch/pen only nudges while in contact; mouse nudges on hover.
      if (e.pointerType !== "mouse" && !(press && e.pointerId === press.id)) return;
      if (!hasLast || now - lastMoveT > 120) {
        lastX = e.clientX;
        lastY = e.clientY;
        hasLast = true;
        lastMoveT = now;
        return;
      }
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      lastMoveT = now;
      const gain = e.pointerType === "mouse" ? NUDGE_GAIN_MOUSE : NUDGE_GAIN_TOUCH;
      // Screen y grows downward; world y grows upward.
      nudgeX += dx * gain;
      nudgeY -= dy * gain;
      const len = Math.hypot(nudgeX, nudgeY);
      if (len > NUDGE_MAX) {
        nudgeX *= NUDGE_MAX / len;
        nudgeY *= NUDGE_MAX / len;
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!press || e.pointerId !== press.id) return;
      const p = press;
      press = null;
      const moved = Math.max(p.moved, Math.hypot(e.clientX - p.x, e.clientY - p.y));
      if (moved > TAP_MAX_MOVE || performance.now() - p.t > TAP_MAX_TIME) return;
      // Real click / tap: aim a soft gust from the pointer toward the far side.
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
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
        ? 1.2
        : 1;
      gustX = dx * GUST_STRENGTH * boost;
      gustY = dy * GUST_STRENGTH * boost;
      gustStart = performance.now();
    };

    const onCancel = (e: PointerEvent) => {
      // Scroll gestures on touch end with pointercancel: never a tap.
      if (press && e.pointerId === press.id) press = null;
    };

    const onLeave = () => {
      hasLast = false;
    };

    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onCancel, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave, { passive: true });

    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - prev) / 1000));
      prev = now;

      // Nudge follows pointer motion smoothly, then settles back to zero.
      const decay = Math.exp(-NUDGE_DECAY * dt);
      nudgeX *= decay;
      nudgeY *= decay;
      const follow = 1 - Math.exp(-NUDGE_FOLLOW * dt);
      smoothNudgeX += (nudgeX - smoothNudgeX) * follow;
      smoothNudgeY += (nudgeY - smoothNudgeY) * follow;

      // Gust envelope: smoothstep ease-in, exponential ease-out.
      let env = 0;
      if (gustStart >= 0) {
        const t = (now - gustStart) / 1000;
        if (t < GUST_ATTACK) {
          const u = t / GUST_ATTACK;
          env = u * u * (3 - 2 * u);
        } else {
          env = Math.exp(-(t - GUST_ATTACK) / (GUST_RELEASE / 3));
          if (env < 0.005) {
            env = 0;
            gustStart = -1;
          }
        }
      }

      const targetX = AMBIENT_VX + smoothNudgeX + gustX * env;
      const targetY = AMBIENT_VY + smoothNudgeY + gustY * env;
      const ease = 1 - Math.exp(-FLOW_FOLLOW * dt);
      flowX += (targetX - flowX) * ease;
      flowY += (targetY - flowY) * ease;

      const mag = Math.hypot(flowX, flowY);
      if (mag > 1e-4) {
        SHARED_WIND.dir[0] = flowX / mag;
        SHARED_WIND.dir[1] = flowY / mag;
        SHARED_WIND.strength[0] = mag;
        SHARED_WIND.strength[1] = mag;
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [interactive]);

  if (!active) return null;

  return (
    <div ref={containerRef} className="nfr-smoke-canvas" aria-hidden>
      <SmokeErrorBoundary>
        <SmokeScene
          frameloop={reducedMotion || hidden ? "demand" : "always"}
          dpr={DPR}
          resize={RESIZE}
          gl={GL}
          style={CANVAS_STYLE}
          camera={CAMERA}
          smoke={smokeProps}
        />
      </SmokeErrorBoundary>
    </div>
  );
}
