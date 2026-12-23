"use client";

import { useEffect } from "react";

/**
 * Global image-loading shimmer. Marks every <img> (next/image included) as
 * pending until it has loaded, so the CSS in globals.css can paint a
 * monochrome shimmer behind it and fade it in. Attributes are written
 * straight to the DOM (never through React), so hydration is unaffected.
 */
export function ImageShimmer() {
  useEffect(() => {
    const cleanups: Array<() => void> = [];

    const settle = (img: HTMLImageElement) => {
      img.setAttribute("data-nfr-img", "loaded");
    };

    const track = (img: HTMLImageElement) => {
      if (img.hasAttribute("data-nfr-img")) return;
      // Already decoded (cached / SSR-loaded): no shimmer, no flash.
      if (img.complete) return;
      img.setAttribute("data-nfr-img", "pending");
      const done = () => settle(img);
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
      cleanups.push(() => {
        img.removeEventListener("load", done);
        img.removeEventListener("error", done);
      });
      // Guard: if neither event fires, settle once the browser reports done.
      const timer = window.setTimeout(() => {
        if (img.complete) settle(img);
      }, 8000);
      cleanups.push(() => window.clearTimeout(timer));
    };

    const scan = (root: ParentNode) => {
      root.querySelectorAll("img").forEach(track);
    };

    scan(document);

    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "attributes" && record.target instanceof HTMLImageElement) {
          const img = record.target;
          if (img.getAttribute("data-nfr-img") === "pending" && img.complete) settle(img);
          else if (!img.complete && img.getAttribute("data-nfr-img") !== "pending") {
            img.removeAttribute("data-nfr-img");
            track(img);
          }
          continue;
        }
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLImageElement) track(node);
          else if (node instanceof Element) scan(node);
        });
      }
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src", "srcset"],
    });

    return () => {
      observer.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return null;
}
