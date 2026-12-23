"use client";

import { useEffect, useRef } from "react";

/**
 * Procedural smoke — the site's smoke, drawn live on one fixed 2D canvas that
 * sits BEHIND every site component (see .nfr-smoke-canvas in globals.css).
 *
 * Ambient: distinct curling smoke wisps — tapered, silky ribbons (bright thin
 * core + soft feathered halo) that flow along a smooth curl field, twist,
 * roll into eddies and continuously billow and reshape. A faint low haze
 * underneath gives a little depth without turning into grey fog.
 *
 * Click: a tap/click releases a handful of curling tendrils that spiral out
 * of the pointer, curl upward and dissolve into the ambient smoke.
 *
 * Decorative only: fixed, aria-hidden, pointer-events: none. Rendered at a
 * capped resolution, paused while the tab is hidden. prefers-reduced-motion
 * gets one still frame of smoke; prefers-reduced-data hides it (CSS).
 */

type Pt = { x: number; y: number };

type Wisp = {
  x: number;
  y: number;
  angle: number;
  turn: number;
  len: number;
  width: number;
  alpha: number;
  speed: number;
  phase: number;
  freq: number;
  curl: number;
  wander: number;
  age: number;
  life: number;
  zone: Zone;
};

type Tendril = {
  x: number;
  y: number;
  angle: number;
  spin: number;
  speed: number;
  len: number;
  grow: number;
  width: number;
  alpha: number;
  phase: number;
  curl: number;
  age: number;
  life: number;
};

type Haze = {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  sprite: number;
};

type Zone = "top" | "mid" | "bottom";

const MAX_TENDRILS = 40;
const INTERACTIVE = 'button, a, [role="button"], summary, label, input[type="submit"]';

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);

/** Smooth curl-like flow angle from layered sines (cheap curl noise). */
function flow(x: number, y: number, t: number, k: number) {
  return (
    Math.sin(x * k * 1.0 + t * 0.45) * 1.25 +
    Math.cos(y * k * 1.35 - t * 0.36) * 1.05 +
    Math.sin((x + y) * k * 0.55 + t * 0.22) * 0.9 +
    Math.sin((x - y) * k * 2.1 - t * 0.6) * 0.35
  );
}

export function SmokeCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduceData = window.matchMedia("(prefers-reduced-data: reduce)");

    // Faint, irregular low haze sprites (depth only — the wisps carry the look).
    const HAZE = 160;
    const hazeSprites: HTMLCanvasElement[] = [];
    for (let s = 0; s < 2; s++) {
      const c = document.createElement("canvas");
      c.width = c.height = HAZE;
      const g = c.getContext("2d");
      if (!g) return;
      for (let i = 0; i < 6; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * HAZE * 0.18;
        const cx = HAZE / 2 + Math.cos(ang) * dist;
        const cy = HAZE / 2 + Math.sin(ang) * dist * 0.6;
        const r = HAZE * rand(0.18, 0.3);
        const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
        grad.addColorStop(0, "rgba(225,225,225,0.22)");
        grad.addColorStop(0.55, "rgba(210,210,210,0.08)");
        grad.addColorStop(1, "rgba(200,200,200,0)");
        g.fillStyle = grad;
        g.fillRect(0, 0, HAZE, HAZE);
      }
      g.globalCompositeOperation = "destination-in";
      const mask = g.createRadialGradient(HAZE / 2, HAZE / 2, HAZE * 0.15, HAZE / 2, HAZE / 2, HAZE / 2);
      mask.addColorStop(0, "rgba(0,0,0,1)");
      mask.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = mask;
      g.fillRect(0, 0, HAZE, HAZE);
      hazeSprites.push(c);
    }

    let w = 0;
    let h = 0;
    let small = false;
    // Wisps are drawn as vectors, so render a little under native DPR on
    // dense screens to stay ~60fps while keeping edges crisp.
    const wisps: Wisp[] = [];
    const tendrils: Tendril[] = [];
    const hazes: Haze[] = [];
    let pts: Pt[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 1.25);
      w = window.innerWidth;
      h = window.innerHeight;
      small = w < 768;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    };

    const zoneY = (zone: Zone) => {
      if (zone === "top") return rand(-0.05, 0.22) * h;
      if (zone === "mid") return rand(0.3, 0.68) * h;
      return rand(0.7, 1.05) * h;
    };

    const resetWisp = (p: Wisp, initial: boolean) => {
      p.x = rand(-0.1, 1.1) * w;
      p.y = zoneY(p.zone);
      const base = Math.min(Math.max(w, 420), 1440);
      p.len = base * (small ? rand(0.42, 0.7) : rand(0.28, 0.5));
      p.width = (small ? rand(16, 26) : rand(22, 38)) * (p.zone === "top" ? 0.8 : 1);
      p.alpha = p.zone === "top" ? rand(0.6, 0.78) : rand(0.7, 0.9);
      // Mostly horizontal flow, slightly rising, either direction.
      const dir = Math.random() < 0.5 ? 0 : Math.PI;
      p.angle = dir + rand(-0.45, 0.45) - 0.12;
      p.turn = rand(-0.5, 0.5);
      p.speed = rand(16, 30);
      p.phase = Math.random() * Math.PI * 2;
      p.freq = rand(0.7, 1.3);
      p.curl = rand(0.8, 1.35);
      p.wander = rand(-0.25, 0.25);
      p.life = rand(13, 21);
      p.age = initial ? Math.random() * p.life : 0;
    };

    const build = () => {
      wisps.length = 0;
      hazes.length = 0;
      const counts: Record<Zone, number> = small
        ? { top: 3, mid: 4, bottom: 4 }
        : { top: 4, mid: 6, bottom: 6 };
      (Object.keys(counts) as Zone[]).forEach((zone) => {
        for (let i = 0; i < counts[zone]; i++) {
          const p = { zone } as Wisp;
          resetWisp(p, true);
          wisps.push(p);
        }
      });
      const hn = small ? 3 : 5;
      for (let i = 0; i < hn; i++) {
        hazes.push({
          x: rand(0, 1) * w,
          y: rand(0.1, 1.05) * h,
          r: Math.min(Math.max(w, 600), 1400) * rand(0.22, 0.34),
          alpha: rand(0.35, 0.6),
          phase: Math.random() * Math.PI * 2,
          sprite: i % 2,
        });
      }
      pts = Array.from({ length: 64 }, () => ({ x: 0, y: 0 }));
    };

    let time = 0;
    const k = () => (small ? 0.0065 : 0.0042);

    /** Integrate a streamline of the curl field from (x0, y0). */
    const trace = (
      x0: number,
      y0: number,
      angle0: number,
      n: number,
      step: number,
      t: number,
      phase: number,
      curl: number,
      bend: number,
    ) => {
      let x = x0;
      let y = y0;
      let a = angle0;
      const kk = k();
      for (let i = 0; i < n; i++) {
        pts[i].x = x;
        pts[i].y = y;
        const u = i / (n - 1);
        const target = flow(x, y, t, kk) * curl + bend * (u - 0.5) * 2 + Math.sin(u * 5 + phase) * 0.25;
        // Steer toward the flow direction, smoothly.
        let d = target - a;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        a += d * 0.22;
        x += Math.cos(a) * step;
        y += Math.sin(a) * step;
      }
    };

    /**
     * Draw a tapered ribbon through pts[0..n-1] as filled polygons: a wide,
     * feathered smoky halo, a soft body and a brighter silky inner core.
     * Width tapers to nothing at both ends and billows along the strand.
     * One fill per pass means no bright seams at segment joints.
     */
    const ribbon = (
      n: number,
      width: number,
      alpha: number,
      phase: number,
      t: number,
      coreBoost: number,
    ) => {
      if (alpha <= 0.004 || n < 3) return;
      const hw = new Array<number>(n);
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const taper = Math.pow(Math.sin(Math.PI * u), 0.7);
        const billow =
          0.7 +
          0.3 * (0.5 + 0.5 * Math.sin(u * 8 + phase + t * 0.9)) *
            (0.6 + 0.4 * Math.sin(u * 3.1 - t * 0.5 + phase));
        hw[i] = (width * taper * billow) / 2;
      }
      const nx = new Array<number>(n);
      const ny = new Array<number>(n);
      for (let i = 0; i < n; i++) {
        const a0 = Math.max(i - 1, 0);
        const b0 = Math.min(i + 1, n - 1);
        const tx = pts[b0].x - pts[a0].x;
        const ty = pts[b0].y - pts[a0].y;
        const l = Math.hypot(tx, ty) || 1;
        nx[i] = -ty / l;
        ny[i] = tx / l;
      }
      const passes: Array<[number, number, string]> = [
        [3.4, 0.045, "205,205,205"],
        [2.3, 0.07, "215,215,215"],
        [1.5, 0.11, "228,228,228"],
        [0.9, 0.16, "238,238,238"],
        [0.42, 0.3 * coreBoost, "250,250,250"],
        [0.16, 0.42 * coreBoost, "255,255,255"],
      ];
      for (const [wf, af, col] of passes) {
        const a = alpha * af;
        if (a <= 0.003) continue;
        ctx.globalAlpha = a;
        ctx.fillStyle = "rgb(" + col + ")";
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const x = pts[i].x + nx[i] * hw[i] * wf;
          const y = pts[i].y + ny[i] * hw[i] * wf;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        for (let i = n - 1; i >= 0; i--) {
          ctx.lineTo(pts[i].x - nx[i] * hw[i] * wf, pts[i].y - ny[i] * hw[i] * wf);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const drawHaze = (animate: boolean) => {
      for (const z of hazes) {
        const dx = animate ? Math.sin(time * 0.18 + z.phase) * 40 : 0;
        const dy = animate ? Math.cos(time * 0.14 + z.phase * 1.3) * 24 : 0;
        const breathe = animate ? 1 + Math.sin(time * 0.3 + z.phase) * 0.08 : 1;
        ctx.globalAlpha = z.alpha * 0.5;
        const r = z.r * breathe;
        ctx.drawImage(hazeSprites[z.sprite], z.x + dx - r, z.y + dy - r * 0.6, r * 2, r * 1.2);
      }
      ctx.globalAlpha = 1;
    };

    const drawWisps = (animate: boolean) => {
      const t = animate ? time : 0;
      for (const p of wisps) {
        const lt = p.age / p.life;
        const env = Math.pow(Math.sin(Math.PI * clamp01(lt)), 0.7);
        const a = p.alpha * env;
        if (a <= 0.004) continue;
        const n = small ? 34 : 44;
        const step = p.len / (n - 1);
        // Main ribbon.
        trace(p.x, p.y, p.angle, n, step, t * p.freq, p.phase, p.curl, p.turn);
        ribbon(n, p.width, a, p.phase, t, 1);
        // Companion strand: offset, thinner, slightly out of phase — a twist.
        const off = p.width * (1.3 + 0.5 * Math.sin(t * 0.7 + p.phase));
        const nx = -Math.sin(p.angle);
        const ny = Math.cos(p.angle);
        const n2 = n - 6;
        trace(
          p.x + nx * off + Math.cos(p.angle) * step * 3,
          p.y + ny * off + Math.sin(p.angle) * step * 3,
          p.angle + 0.08,
          n2,
          step * 0.92,
          t * p.freq + 0.35,
          p.phase + 1.9,
          p.curl * 1.08,
          p.turn - 0.15,
        );
        ribbon(n2, p.width * 0.55, a * 0.7, p.phase + 2, t, 0.9);
        // Thin trailing filament that peels away — fine detail.
        const n3 = Math.floor(n * 0.6);
        trace(
          p.x - nx * off * 0.8,
          p.y - ny * off * 0.8,
          p.angle - 0.12,
          n3,
          step * 0.8,
          t * p.freq - 0.5,
          p.phase + 3.7,
          p.curl * 1.2,
          p.turn + 0.3,
        );
        ribbon(n3, p.width * 0.3, a * 0.6, p.phase + 4, t, 1.1);
      }
    };

    const drawTendrils = () => {
      for (const q of tendrils) {
        const lt = q.age / q.life;
        const fadeIn = Math.min(lt / 0.1, 1);
        const a = q.alpha * fadeIn * Math.pow(1 - lt, 1.2);
        if (a <= 0.004) continue;
        const n = 26;
        const len = q.len + q.grow * q.age;
        const step = len / (n - 1);
        // Spiral: heading rotates along the strand, loosening over time.
        let x = q.x;
        let y = q.y;
        let ang = q.angle + q.spin * q.age * 0.8;
        for (let i = 0; i < n; i++) {
          pts[i].x = x;
          pts[i].y = y;
          const u = i / (n - 1);
          ang += (q.spin * (1.1 - 0.6 * u) + Math.sin(u * 6 + q.phase + q.age * 3) * 0.35 * q.curl) * 0.22;
          // Curl upward as it travels.
          ang += (-Math.PI / 2 - ang) * 0.035 * u;
          x += Math.cos(ang) * step;
          y += Math.sin(ang) * step;
        }
        ribbon(n, q.width * (1 + lt * 0.9), a, q.phase, q.age * 1.5, 1.15);
      }
    };

    let raf = 0;
    let last = 0;

    const step = (dt: number) => {
      time += dt;
      for (const p of wisps) {
        p.age += dt;
        if (p.age >= p.life) {
          resetWisp(p, false);
          continue;
        }
        // Drift along its heading, slowly rising and swaying.
        p.x += (Math.cos(p.angle) * p.speed + Math.sin(time * 0.4 + p.phase) * 5) * dt;
        p.y += (Math.sin(p.angle) * p.speed - 5 + Math.cos(time * 0.33 + p.phase) * 4) * dt;
        p.angle += p.wander * 0.08 * dt;
        const m = p.len * 0.6;
        if (p.x < -m * 1.5) p.x = w + m;
        if (p.x > w + m * 1.5) p.x = -m;
        if (p.y < -m) p.y = h + m * 0.5;
        if (p.y > h + m) p.y = -m * 0.5;
      }
      for (let i = tendrils.length - 1; i >= 0; i--) {
        const q = tendrils[i];
        q.age += dt;
        if (q.age >= q.life) {
          tendrils.splice(i, 1);
          continue;
        }
        const drag = Math.exp(-1.4 * dt);
        q.speed *= drag;
        q.x += Math.cos(q.angle) * q.speed * dt;
        q.y += (Math.sin(q.angle) * q.speed - 34) * dt;
        q.angle += q.spin * 0.25 * dt;
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      drawHaze(true);
      drawWisps(true);
      drawTendrils();
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      step(dt);
      render();
      raf = requestAnimationFrame(frame);
    };

    const still = () => {
      ctx.clearRect(0, 0, w, h);
      drawHaze(false);
      drawWisps(false);
    };

    const start = () => {
      if (raf || document.hidden || reduceMotion.matches || reduceData.matches) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const applyMode = () => {
      stop();
      tendrils.length = 0;
      if (reduceData.matches) {
        ctx.clearRect(0, 0, w, h);
        return;
      }
      if (reduceMotion.matches) still();
      else {
        render();
        start();
      }
    };

    resize();
    build();
    applyMode();

    const onResize = () => {
      resize();
      build();
      if (!raf) applyMode();
    };

    const burst = (x: number, y: number, rich: boolean) => {
      const n = rich ? 7 : 5;
      const base = Math.random() * Math.PI * 2;
      for (let i = 0; i < n; i++) {
        if (tendrils.length >= MAX_TENDRILS) tendrils.shift();
        const ang = base + (i / n) * Math.PI * 2 + rand(-0.3, 0.3);
        tendrils.push({
          x: x + Math.cos(ang) * 3,
          y: y + Math.sin(ang) * 3,
          angle: ang,
          spin: (i % 2 === 0 ? 1 : -1) * rand(1.6, 2.8),
          speed: rand(40, rich ? 95 : 75),
          len: rand(26, 44) * (rich ? 1.2 : 1),
          grow: rand(40, 70),
          width: rand(14, 20) * (rich ? 1.2 : 1),
          alpha: rand(0.85, 1),
          phase: Math.random() * Math.PI * 2,
          curl: rand(0.8, 1.3),
          age: 0,
          life: rand(1.0, 1.35),
        });
      }
      if (!raf) start();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reduceMotion.matches || reduceData.matches) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const el = e.target instanceof Element ? e.target : null;
      burst(e.clientX, e.clientY, !!el?.closest(INTERACTIVE));
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    reduceMotion.addEventListener("change", applyMode);
    reduceData.addEventListener("change", applyMode);

    return () => {
      stop();
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduceMotion.removeEventListener("change", applyMode);
      reduceData.removeEventListener("change", applyMode);
    };
  }, []);

  return <canvas ref={ref} className="nfr-smoke-canvas" aria-hidden />;
}
