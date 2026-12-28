"use client";

import { useEffect, useRef, useState } from "react";
import type { OrderVisual } from "@/lib/order-images";
import { Icon } from "@/components/ui/Icon";

function Placeholder() {
  return (
    <span
      className="flex h-full w-full items-center justify-center text-fg-3"
      role="img"
      aria-label="Image unavailable"
      title="Image unavailable"
    >
      <Icon name="bag" size={22} />
    </span>
  );
}

function Visual({ visual }: { visual: OrderVisual }) {
  const [attempt, setAttempt] = useState(0);
  const ref = useRef<HTMLImageElement>(null);
  const candidates = [visual.src, visual.fallback].filter(Boolean);
  const src = candidates[attempt];

  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setAttempt((n) => n + 1);
    }
  }, [src]);

  if (!src) return <Placeholder />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={src}
      ref={ref}
      src={src}
      alt={visual.alt}
      loading="lazy"
      onError={() => setAttempt((n) => n + 1)}
      className={
        attempt === 0 && visual.cutout
          ? "h-full min-w-0 w-full object-contain p-1"
          : "h-full min-w-0 w-full object-cover"
      }
    />
  );
}

export function OrderItemImages({
  visuals = [],
  size = "track",
}: {
  visuals?: OrderVisual[];
  size?: "track" | "account";
}) {
  const multiple = visuals.length > 1;
  const dimensions =
    size === "account"
      ? multiple ? "h-24 w-36 sm:h-28 sm:w-44" : "size-24 sm:size-28"
      : multiple ? "h-24 w-32 sm:w-36" : "h-24 w-20";
  return (
    <div
      className={`relative flex ${dimensions} shrink-0 overflow-hidden bg-ink-900 [background-image:radial-gradient(ellipse_at_50%_45%,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0.02)_70%)]`}
    >
      {visuals.length ? (
        visuals.map((visual, index) => (
          <div key={`${visual.src}-${index}`} className="h-full min-w-0 flex-1">
            <Visual visual={visual} />
          </div>
        ))
      ) : (
        <Placeholder />
      )}
    </div>
  );
}
