"use client";

import { useEffect, useRef } from "react";

/**
 * Procedural smoke — the site's smoke, drawn live on one fixed 2D canvas.
 *
 * Ambient: layered soft smoke clouds (top, bottom and hero zones) built from a
 * few pre-rendered irregular smoke sprites. Every cloud is made of several
 * lobes that drift on curl-like sine flows, rotate, stretch and squash on
 * their own cycles, and slowly spawn and dissipate, so the smoke billows and
 * reshapes continuously instead of sliding around like a picture.
 *
 * Click: a tap/click releases swirling wisps at the pointer that curl, rise
 * and dissolve into the ambient smoke.
 *
 * Decorative only: fixed, aria-hidden, pointer-events: none. Capped DPR and
 * particle counts, paused while the tab is hidden. prefers-reduced-motion
 * gets one still frame of smoke; prefers-reduced-data hides it (CSS).
 */

type Lobe = {
  ox: number;
  oy: number;
  scale: number;
  sprite: number;
  rot: number;
  spin: number;
  phase: number;
  sx: number;
  sy: number;
};

type Cloud = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  age: number;
  life: number;
  zone: Zone;
  phase: number;
  drift: number;
  lobes: Lobe[];
};

type Wisp = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  grow: number;
  age: number;
  life: number;
  alpha: number;
  rot: number;
  spin: number;
  sway: number;
  phase: number;
  sprite: number;
  sx: number;
  sy: number;
};

type Zone = "top" | "bottom" | "hero";

const SPRITE = 192;
const SPRITES = 4;
const MAX_WISPS = 48;
const INTERACTIVE = 'button, a, [role="button"], summary, label, input[type="submit"]';

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function SmokeCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduceData = window.matchMedia("(prefers-reduced-data: reduce)");

    // --- Irregular smoke sprites: clusters of soft blobs, softly masked to a circle.
    const sprites: HTMLCanvasElement[] = [];
    for (let s = 0; s < SPRITES; s++) {
      const c = document.createElement("canvas");
      c.width = c.height = SPRITE;
      const g = c.getContext("2d");
      if (!g) return;
      const blobs = 7 + Math.floor(Math.random() * 4);
      for (let i = 0; i < blobs; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * SPRITE * 0.2;
        const cx = SPRITE / 2 + Math.cos(ang) * dist;
        const cy = SPRITE / 2 + Math.sin(ang) * dist * 0.7;
        const r = SPRITE * rand(0.16, 0.3);
        const a = rand(0.16, 0.3);
        g.save();
        g.translate(cx, cy);
        g.rotate(Math.random() * Math.PI);
        g.scale(rand(1, 1.6), rand(0.55, 0.9));
        const grad = g.createRadialGradient(0, 0, 0, 0, 0, r);
        grad.addColorStop(0, `rgba(255,255,255,${a})`);
        grad.addColorStop(0.4, `rgba(238,238,238,${a * 0.5})`);
        grad.addColorStop(0.75, `rgba(215,215,215,${a * 0.14})`);
        grad.addColorStop(1, "rgba(200,200,200,0)");
        g.fillStyle = grad;
        g.beginPath();
        g.arc(0, 0, r, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      // Fade sprite edges so nothing ends in a hard line.
      g.globalCompositeOperation = "destination-in";
      const mask = g.createRadialGradient(
        SPRITE / 2, SPRITE / 2, SPRITE * 0.18,
        SPRITE / 2, SPRITE / 2, SPRITE / 2,
      );
      mask.addColorStop(0, "rgba(0,0,0,1)");
      mask.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = mask;
      g.fillRect(0, 0, SPRITE, SPRITE);
      sprites.push(c);
    }

    let w = 0;
    let h = 0;
    let dpr = 1;
    // Smoke is soft, so it is rendered into a half-resolution buffer and
    // upscaled — ~4x fewer pixels to fill, no visible quality loss.
    const buf = document.createElement("canvas");
    const bctx = buf.getContext("2d");
    if (!bctx) return;
    const S = 0.5;
    const clouds: Cloud[] = [];
    const wisps: Wisp[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buf.width = Math.max(1, Math.round(w * S));
      buf.height = Math.max(1, Math.round(h * S));
      bctx.setTransform(S, 0, 0, S, 0, 0);
    };

    const zoneY = (zone: Zone) => {
      if (zone === "top") return rand(-0.08, 0.2) * h;
      if (zone === "hero") return rand(0.45, 0.95) * h;
      return rand(0.68, 1.08) * h;
    };

    const zoneAlpha = (zone: Zone) => {
      if (zone === "top") return rand(0.09, 0.15);
      if (zone === "hero") return rand(0.11, 0.18);
      return rand(0.14, 0.22);
    };

    const resetCloud = (c: Cloud, initial: boolean) => {
      c.x = rand(-0.1, 1.1) * w;
      c.y = zoneY(c.zone);
      const dir = Math.random() < 0.5 ? -1 : 1;
      c.vx = dir * rand(7, 16);
      c.vy = c.zone === "top" ? rand(1, 4) : -rand(3, 8);
      const base = Math.min(Math.max(w, 700), 1500);
      c.r = c.zone === "top" ? base * rand(0.16, 0.24) : base * rand(0.2, 0.32);
      c.alpha = zoneAlpha(c.zone);
      c.life = rand(11, 18);
      c.age = initial ? Math.random() * c.life : 0;
      c.phase = Math.random() * Math.PI * 2;
      c.drift = rand(0.25, 0.45);
      const n = 3 + Math.floor(Math.random() * 2);
      c.lobes = [];
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2 + Math.random();
        c.lobes.push({
          ox: Math.cos(ang) * rand(0.15, 0.55),
          oy: Math.sin(ang) * rand(0.1, 0.35),
          scale: rand(0.55, 0.95),
          sprite: Math.floor(Math.random() * SPRITES),
          rot: Math.random() * Math.PI * 2,
          spin: rand(-0.12, 0.12) || 0.05,
          phase: Math.random() * Math.PI * 2,
          sx: rand(1.1, 1.6),
          sy: rand(0.55, 0.85),
        });
      }
    };

    const buildClouds = () => {
      clouds.length = 0;
      const small = w < 768;
      const counts: Record<Zone, number> = small
        ? { top: 3, hero: 3, bottom: 4 }
        : { top: 4, hero: 4, bottom: 6 };
      (Object.keys(counts) as Zone[]).forEach((zone) => {
        for (let i = 0; i < counts[zone]; i++) {
          const c = { zone } as Cloud;
          resetCloud(c, true);
          clouds.push(c);
        }
      });
    };

    let time = 0;

    const drawClouds = (animate: boolean, ctx: CanvasRenderingContext2D) => {
      for (const c of clouds) {
        const t = c.age / c.life;
        // Smooth spawn and dissipate.
        const env = Math.sin(Math.PI * Math.min(Math.max(t, 0), 1));
        const a = c.alpha * Math.pow(env, 0.8);
        if (a <= 0.004) continue;
        for (const l of c.lobes) {
          // Curl-like flow: each lobe wanders on its own pair of sine waves.
          const fx = animate
            ? Math.sin(time * c.drift + l.phase) * 0.22 +
              Math.sin(time * c.drift * 0.53 + l.phase * 1.7 + c.phase) * 0.12
            : 0;
          const fy = animate
            ? Math.cos(time * c.drift * 0.8 + l.phase * 1.3) * 0.16 +
              Math.sin(time * c.drift * 0.37 + c.phase) * 0.08
            : 0;
          const breathe = animate ? Math.sin(time * 0.55 + l.phase) : 0;
          const stretch = animate ? Math.sin(time * 0.42 + l.phase * 2.1) : 0;
          const size = c.r * l.scale * (1 + breathe * 0.14) * (0.85 + 0.15 * env);
          const x = c.x + (l.ox + fx) * c.r;
          const y = c.y + (l.oy + fy) * c.r;
          ctx.save();
          ctx.globalAlpha = a * (0.75 + 0.25 * (l.scale - 0.55) / 0.4);
          ctx.translate(x, y);
          ctx.rotate(l.rot);
          ctx.scale(l.sx * (1 + stretch * 0.18), l.sy * (1 - stretch * 0.12));
          ctx.drawImage(sprites[l.sprite], -size, -size, size * 2, size * 2);
          ctx.restore();
        }
      }
    };

    const drawWisps = (ctx: CanvasRenderingContext2D) => {
      for (const p of wisps) {
        const t = p.age / p.life;
        const fadeIn = Math.min(t / 0.12, 1);
        const fadeOut = Math.pow(1 - t, 1.3);
        const a = p.alpha * fadeIn * fadeOut;
        if (a <= 0.002) continue;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        // Stretch along motion as it curls, relax as it dissipates.
        ctx.scale(p.sx * (1 + 0.25 * (1 - t)), p.sy * (1 + 0.3 * t));
        ctx.drawImage(sprites[p.sprite], -p.r, -p.r, p.r * 2, p.r * 2);
        ctx.restore();
      }
    };

    let raf = 0;
    let last = 0;

    const step = (dt: number) => {
      time += dt;
      for (const c of clouds) {
        c.age += dt;
        if (c.age >= c.life) resetCloud(c, false);
        c.x += (c.vx + Math.sin(time * 0.5 + c.phase) * 6) * dt;
        c.y += (c.vy + Math.cos(time * 0.4 + c.phase * 1.3) * 4) * dt;
        // Wrap horizontally so the field never empties at the edges.
        const m = c.r * 1.2;
        if (c.x < -m) c.x = w + m;
        if (c.x > w + m) c.x = -m;
        for (const l of c.lobes) l.rot += l.spin * dt;
      }
      for (let i = wisps.length - 1; i >= 0; i--) {
        const p = wisps[i];
        p.age += dt;
        if (p.age >= p.life) {
          wisps.splice(i, 1);
          continue;
        }
        const drag = Math.exp(-1.6 * dt);
        p.vx *= drag;
        p.vy = p.vy * drag - 12 * dt;
        p.x += (p.vx + Math.sin(p.age * 3 + p.phase) * p.sway) * dt;
        p.y += p.vy * dt;
        p.r += p.grow * dt;
        p.rot += p.spin * dt;
      }
    };

    const render = () => {
      bctx.clearRect(0, 0, w, h);
      drawClouds(true, bctx);
      drawWisps(bctx);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(buf, 0, 0, w, h);
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      step(dt);
      render();
      raf = requestAnimationFrame(frame);
    };

    const still = () => {
      bctx.clearRect(0, 0, w, h);
      drawClouds(false, bctx);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(buf, 0, 0, w, h);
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
      wisps.length = 0;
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
    buildClouds();
    applyMode();

    const onResize = () => {
      resize();
      buildClouds();
      if (!raf) applyMode();
    };

    const burst = (x: number, y: number, rich: boolean) => {
      const n = rich ? 8 : 6;
      const base = Math.random() * Math.PI * 2;
      for (let i = 0; i < n; i++) {
        if (wisps.length >= MAX_WISPS) wisps.shift();
        const ang = base + (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
        const speed = 22 + Math.random() * (rich ? 51 : 39);
        wisps.push({
          x: x + Math.cos(ang) * 4,
          y: y + Math.sin(ang) * 4,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed * 0.6 - 17,
          r: (rich ? 24 : 19) + Math.random() * 14,
          grow: 38 + Math.random() * 25,
          age: 0,
          life: 0.95 + Math.random() * 0.25,
          alpha: (rich ? 0.5 : 0.4) + Math.random() * 0.08,
          rot: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 1.8,
          sway: 10 + Math.random() * 14,
          phase: Math.random() * Math.PI * 2,
          sprite: Math.floor(Math.random() * SPRITES),
          sx: rand(1.1, 1.45),
          sy: rand(0.7, 0.95),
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
