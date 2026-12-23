"use client";

import { createElement, useEffect, useState } from "react";
import Image from "next/image";

type Props = {
  glbSrc: string;
  posterSrc: string;
  alt: string;
  className?: string;
};

export function ProductViewer3D({ glbSrc, posterSrc, alt, className }: Props) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setReducedMotion(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    let cancelled = false;
    const existing = document.querySelector("script[data-nfr-model-viewer]");
    if (existing) {
      const timer = window.setTimeout(() => {
        if (!cancelled) setReady(true);
      }, 0);
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }
    const script = document.createElement("script");
    script.type = "module";
    script.src = "https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js";
    script.dataset.nfrModelViewer = "1";
    script.onload = () => {
      if (!cancelled) setReady(true);
    };
    script.onerror = () => {
      if (!cancelled) setFailed(true);
    };
    document.head.appendChild(script);
    return () => {
      cancelled = true;
    };
  }, [reducedMotion]);

  if (failed || reducedMotion || !ready) {
    return (
      <div className={className}>
        <div className="relative h-full min-h-[320px] w-full">
          <Image src={posterSrc} alt={alt} fill className="object-contain p-6" sizes="56vw" />
          {!ready && !failed && !reducedMotion ? (
            <div className="nfr-shimmer-overlay pointer-events-none absolute inset-0" aria-hidden />
          ) : null}
          {reducedMotion ? (
            <p className="absolute bottom-3 left-0 right-0 text-center text-[10px] uppercase tracking-[0.16em] text-muted">
              3D paused · reduced motion
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {createElement("model-viewer", {
        src: glbSrc,
        poster: posterSrc,
        alt,
        "camera-controls": true,
        "touch-action": "pan-y",
        "shadow-intensity": "0.6",
        exposure: "1",
        loading: "lazy",
        reveal: "auto",
        style: {
          width: "100%",
          height: "100%",
          minHeight: "420px",
          background: "#080808",
        },
      })}
    </div>
  );
}
