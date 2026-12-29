"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/ui/Icon";
import { useI18n } from "@/lib/i18n";
import {
  irlFullSrc,
  irlPhotosForProduct,
  irlTileSrc,
  type IrlPhoto,
} from "@/data/irl-photos";

// Medium square tiles: ~200px on phones, ~280px on desktop, plus the gap.
const TILE_PX_DESKTOP = 280;
const GAP_PX = 20;
// Keep one half of the track wider than very wide desktop screens.
const MIN_HALF_WIDTH = 3200;

export type IrlTileFocus = "top" | "bottom" | "outfit";

// Tiles use object-cover on 2:3 portrait photos, so only the middle ~2/3 of the
// height is visible unless the crop is biased.
const TILE_FOCUS_CLASS: Record<IrlTileFocus, string> = {
  top: "object-cover object-top",
  bottom: "object-cover object-bottom",
  outfit: "object-cover object-[center_60%]",
};

function defaultTileFocus(slug: string): IrlTileFocus {
  if (slug.startsWith("bundle-")) return "outfit";
  if (slug.includes("sweatpants")) return "bottom";
  return "top";
}

/**
 * Full-width, continuously looping strip of the original Drive photos for this
 * product, shown above the reviews. Clicking a tile opens a swipeable lightbox.
 */
export function IrlAlbum({
  productSlug,
  productName,
  photos: photosOverride,
  tileFocus,
}: {
  /** Product slug, or a bundle identifier used for the data attribute. */
  productSlug: string;
  productName: string;
  /** Explicit photo list (used by bundle pages); defaults to the product's photos. */
  photos?: IrlPhoto[];
  /**
   * Which part of the portrait photo the square tile crop keeps in view.
   * Defaults from the slug: sweatpants pages focus low, tops focus high,
   * bundles sit slightly below center to show as much of the outfit as possible.
   */
  tileFocus?: IrlTileFocus;
}) {
  const productPhotos = irlPhotosForProduct(productSlug);
  const photos = photosOverride ?? productPhotos;
  const { t } = useI18n();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const repeats = useMemo(() => {
    if (photos.length === 0) return 1;
    const perPhoto = TILE_PX_DESKTOP + GAP_PX;
    return Math.max(1, Math.ceil(MIN_HALF_WIDTH / (photos.length * perPhoto)));
  }, [photos.length]);

  if (photos.length === 0) return null;

  const half: { photo: IrlPhoto; index: number }[] = [];
  for (let r = 0; r < repeats; r++) {
    photos.forEach((photo, index) => half.push({ photo, index }));
  }
  // ~45px per second regardless of how many tiles are in the loop.
  const duration = Math.max(30, Math.round((half.length * (TILE_PX_DESKTOP + GAP_PX)) / 45));

  const label = t("See it in real life");

  return (
    <section
      className={`nfr-irl border-t border-line py-10 md:py-14${openIndex !== null ? " is-paused" : ""}`}
      aria-label={label}
      data-irl-album={productSlug}
    >
      <div className="mx-auto mb-6 flex max-w-[var(--content-max)] items-end justify-between gap-4 px-[var(--gutter)] md:mb-8">
        <h2 className="nfr-label text-fg-1">{label}</h2>
        <p className="text-xs text-fg-3">{t("Tap a photo to view it larger")}</p>
      </div>

      <div className="nfr-irl-viewport" dir="ltr">
        <div className="nfr-irl-track" style={{ animationDuration: `${duration}s` }}>
          {[0, 1].map((copy) => (
            <div className="nfr-irl-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
              {half.map(({ photo, index }, i) => {
                const duplicate = copy === 1 || i >= photos.length;
                return (
                  <button
                    key={`${copy}-${i}`}
                    type="button"
                    className="nfr-irl-tile focus-ring"
                    onClick={() => setOpenIndex(index)}
                    tabIndex={duplicate ? -1 : 0}
                    aria-hidden={duplicate ? true : undefined}
                    aria-label={`${productName} — ${t("real-life photo")} ${index + 1}`}
                  >
                    <Image
                      src={irlTileSrc(photo.id)}
                      alt=""
                      fill
                      sizes="(max-width: 767px) 200px, 280px"
                      quality={85}
                      loading="lazy"
                      draggable={false}
                      className={TILE_FOCUS_CLASS[tileFocus ?? defaultTileFocus(productSlug)]}
                    />
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {openIndex !== null ? (
        <IrlLightbox
          photos={photos}
          startIndex={openIndex}
          productName={productName}
          onClose={() => setOpenIndex(null)}
        />
      ) : null}
    </section>
  );
}

function IrlLightbox({
  photos,
  startIndex,
  productName,
  onClose,
}: {
  photos: IrlPhoto[];
  startIndex: number;
  productName: string;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(startIndex);
  const indexRef = useRef(startIndex);

  const goTo = useCallback(
    (next: number) => {
      const el = scrollerRef.current;
      if (!el || photos.length === 0) return;
      const clamped = (next + photos.length) % photos.length;
      const slide = el.children[clamped] as HTMLElement | undefined;
      if (slide) el.scrollTo({ left: slide.offsetLeft - (el.clientWidth - slide.clientWidth) / 2, behavior: "smooth" });
      indexRef.current = clamped;
      setIndex(clamped);
    },
    [photos.length],
  );

  // Jump to the clicked photo without animation, lock page scroll, focus close.
  useEffect(() => {
    const el = scrollerRef.current;
    if (el) {
      const slide = el.children[startIndex] as HTMLElement | undefined;
      if (slide) el.scrollLeft = slide.offsetLeft - (el.clientWidth - slide.clientWidth) / 2;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, [startIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goTo(indexRef.current + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(indexRef.current - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, onClose]);

  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(el.children).forEach((child, i) => {
      const c = child as HTMLElement;
      const d = Math.abs(c.offsetLeft + c.clientWidth / 2 - center);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    if (best !== indexRef.current) {
      indexRef.current = best;
      setIndex(best);
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[calc(var(--z-toast)+30)] bg-black/95"
      role="dialog"
      aria-modal="true"
      aria-label={`${productName} — ${t("See it in real life")}`}
      data-irl-lightbox
      dir="ltr"
    >
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 py-4 md:px-6">
        <p className="nfr-label text-fg-2" aria-live="polite">
          {index + 1} / {photos.length}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-black/40 text-fg-1 focus-ring"
          aria-label={t("Close zoom")}
        >
          <Icon name="close" />
        </button>
      </div>

      <button
        type="button"
        className="absolute left-3 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-black/40 text-fg-1 md:flex focus-ring"
        aria-label={t("Previous image")}
        onClick={() => goTo(index - 1)}
      >
        <Icon name="chevron-left" />
      </button>
      <button
        type="button"
        className="absolute right-3 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-black/40 text-fg-1 md:flex focus-ring"
        aria-label={t("Next image")}
        onClick={() => goTo(index + 1)}
      >
        <Icon name="chevron-right" />
      </button>

      <div
        ref={scrollerRef}
        className="nfr-irl-lightbox-scroller relative flex h-full w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden"
        onScroll={onScroll}
      >
        {photos.map((photo, i) => (
          <div
            key={photo.id}
            className="flex h-full w-full shrink-0 snap-center items-center justify-center px-3 pb-8 pt-20 md:px-20"
          >
            {/* Only load the current photo and its neighbours up front. */}
            <Image
              src={irlFullSrc(photo.id)}
              alt={`${productName} — ${t("real-life photo")} ${i + 1}`}
              width={photo.width}
              height={photo.height}
              quality={92}
              sizes="100vw"
              loading={Math.abs(i - startIndex) <= 1 ? "eager" : "lazy"}
              priority={i === startIndex}
              draggable={false}
              className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain"
            />
          </div>
        ))}
      </div>
    </div>,
    document.body,
  );
}
