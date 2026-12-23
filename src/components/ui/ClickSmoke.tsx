"use client";

import { useEffect, useRef } from "react";

/**
 * Click smoke — a few soft monochrome wisps puff out at the pointer on every
 * tap/click, rise, expand, curl slightly and fade (~1.1s). Purely decorative:
 * the canvas is fixed, aria-hidden and pointer-events: none, so it never
 * intercepts clicks or scroll. The loop only runs while puffs are alive.
 */

type Puff = {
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
};

const MAX_PUFFS = 42;
const SPRITE = 128;
const INTERACTIVE = 'button, a, [role="button"], summary, label, input[type="submit"]';

export function ClickSmoke() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduceData = window.matchMedia("(prefers-reduced-data: reduce)");

    // Pre-rendered soft puff sprite (radial falloff) — cheap to draw each frame.
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = SPRITE;
    const sctx = sprite.getContext("2d");
    if (!sctx) return;
    const g = sctx.createRadialGradient(
      SPRITE / 2, SPRITE / 2, 0,
      SPRITE / 2, SPRITE / 2, SPRITE / 2,
    );
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(0.35, "rgba(236,236,236,0.42)");
    g.addColorStop(0.7, "rgba(210,210,210,0.12)");
    g.addColorStop(1, "rgba(200,200,200,0)");
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, SPRITE, SPRITE);

    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const puffs: Puff[] = [];
    let raf = 0;
    let last = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);

      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.age += dt;
        const t = p.age / p.life;
        if (t >= 1) {
          puffs.splice(i, 1);
          continue;
        }
        // Rise, slow down, drift sideways in a gentle curl.
        const drag = Math.exp(-1.6 * dt);
        p.vx *= drag;
        p.vy = p.vy * drag - 10 * dt;
        p.x += (p.vx + Math.sin(p.age * 2.4 + p.phase) * p.sway) * dt;
        p.y += p.vy * dt;
        p.r += p.grow * dt;
        p.rot += p.spin * dt;

        // Quick fade-in, long smooth fade-out.
        const fadeIn = Math.min(t / 0.12, 1);
        const fadeOut = Math.pow(1 - t, 1.3);
        const a = p.alpha * fadeIn * fadeOut;
        if (a <= 0.002) continue;

        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1.25, 0.85);
        ctx.drawImage(sprite, -p.r, -p.r, p.r * 2, p.r * 2);
        ctx.restore();
      }

      if (puffs.length) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = 0;
        ctx.clearRect(0, 0, w, h);
      }
    };

    const burst = (x: number, y: number, rich: boolean) => {
      const n = rich ? 7 : 5;
      const base = Math.random() * Math.PI * 2;
      for (let i = 0; i < n; i++) {
        if (puffs.length >= MAX_PUFFS) puffs.shift();
        const ang = base + (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
        const speed = 18 + Math.random() * (rich ? 42 : 32);
        puffs.push({
          x: x + Math.cos(ang) * 4,
          y: y + Math.sin(ang) * 4,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed * 0.6 - 14,
          r: (rich ? 20 : 16) + Math.random() * 12,
          grow: 30 + Math.random() * 20,
          age: 0,
          life: 1.25 + Math.random() * 0.3,
          alpha: (rich ? 0.5 : 0.4) + Math.random() * 0.08,
          rot: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 1.2,
          sway: 6 + Math.random() * 10,
          phase: Math.random() * Math.PI * 2,
        });
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reduceMotion.matches || reduceData.matches) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const el = e.target instanceof Element ? e.target : null;
      burst(e.clientX, e.clientY, !!el?.closest(INTERACTIVE));
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("resize", resize, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", resize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} className="nfr-click-smoke" aria-hidden />;
}
