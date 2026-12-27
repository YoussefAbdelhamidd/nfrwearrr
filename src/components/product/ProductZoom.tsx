"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type Props = {
  open: boolean;
  onClose: () => void;
  images: { src: string; alt: string }[];
  index: number;
  onIndexChange: (index: number) => void;
};

export function ProductZoom({ open, onClose, images, index, onIndexChange }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const image = images[index] ?? images[0];

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndexChange((index + 1) % images.length);
      if (e.key === "ArrowLeft") {
        onIndexChange(index === 0 ? images.length - 1 : index - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, onIndexChange, index, images.length]);

  if (!open || !image) return null;

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] bg-black/80 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="Product zoom">
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 py-4 md:px-6">
        <p className="nfr-label text-fg-2">
          {index + 1} / {images.length}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="flex h-11 w-11 items-center justify-center border border-line-strong text-fg-1 focus-ring"
          aria-label="Close zoom"
        >
          <Icon name="close" />
        </button>
      </div>

      <button
        type="button"
        className="absolute start-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-line-strong text-fg-1 md:flex focus-ring"
        aria-label="Previous image"
        onClick={() => onIndexChange(index === 0 ? images.length - 1 : index - 1)}
      >
        <Icon name="chevron-left" />
      </button>
      <button
        type="button"
        className="absolute end-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-line-strong text-fg-1 md:flex focus-ring"
        aria-label="Next image"
        onClick={() => onIndexChange((index + 1) % images.length)}
      >
        <Icon name="chevron-right" />
      </button>

      <div className="relative flex h-full items-center justify-center px-4 pb-28 pt-16">
        <div className="relative h-full w-full max-w-4xl">
          <Image src={image.src} alt={image.alt} fill className="object-contain" sizes="100vw" quality={95} priority />
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 pb-6">
        <p className="mb-4 text-center text-[10px] uppercase tracking-[0.18em] text-fg-3">
          Scroll or click to zoom 2× · Drag to pan · ← → to browse
        </p>
        <div className="flex justify-center gap-2">
          {images.map((img, i) => (
            <button
              key={img.src + i}
              type="button"
              onClick={() => onIndexChange(i)}
              className={cn(
                "relative h-16 w-14 border bg-white/[0.04]",
                i === index ? "border-fg-1 shadow-[var(--glow-sm)]" : "border-line",
              )}
              aria-label={`View image ${i + 1}`}
            >
              <Image src={img.src} alt="" fill className="object-contain" sizes="56px" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
