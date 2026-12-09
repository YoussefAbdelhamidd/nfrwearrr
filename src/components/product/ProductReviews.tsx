"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input, TextArea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type Review = {
  id: string;
  name: string;
  rating: number;
  title: string;
  body: string;
  size: string;
  fit: string;
  verified: boolean;
  photos?: string[];
};

const PLACEHOLDER_REVIEWS: Review[] = [
  {
    id: "1",
    name: "Ahmed M.",
    rating: 5,
    title: "Heavy, clean, perfect.",
    body: "Weight is serious and the black doesn't fade after washes. Oversized L fits exactly how I wanted.",
    size: "L",
    fit: "True to size",
    verified: true,
    photos: ["/nfr/assets/enhanced/hood-logo-detail.png"],
  },
  {
    id: "2",
    name: "Sara K.",
    rating: 5,
    title: "Daily uniform.",
    body: "Lived in this for a week. Soft inside, structured outside. Shipping was quick.",
    size: "M",
    fit: "True to size",
    verified: true,
  },
  {
    id: "3",
    name: "Omar R.",
    rating: 4,
    title: "Quality you feel.",
    body: "Slightly longer sleeves than expected — still keeping it. Eye embroidery is sharp.",
    size: "XL",
    fit: "Runs big",
    verified: true,
  },
];

const DISTRIBUTION = [
  { stars: 5, pct: 78 },
  { stars: 4, pct: 14 },
  { stars: 3, pct: 5 },
  { stars: 2, pct: 2 },
  { stars: 1, pct: 1 },
];

type Props = {
  productName: string;
  sizes: string[];
};

export function ProductReviews({ productName, sizes }: Props) {
  const [tab, setTab] = useState<"all" | "photos">("all");
  const [writeOpen, setWriteOpen] = useState(false);
  const [doneOpen, setDoneOpen] = useState(false);

  const reviews =
    tab === "photos" ? PLACEHOLDER_REVIEWS.filter((r) => r.photos?.length) : PLACEHOLDER_REVIEWS;

  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-12 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-[36px] leading-none text-glow md:text-[48px]">
            Reviews
          </h2>
          <Button type="button" variant="secondary" onClick={() => setWriteOpen(true)}>
            Write a review
          </Button>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[280px_1fr] lg:gap-14">
          <div>
            <div className="flex items-end gap-3">
              <p className="font-display text-[64px] leading-none text-glow">4.8</p>
              <div className="pb-2">
                <Stars value={5} />
                <p className="mt-1 text-sm text-fg-3">126 reviews</p>
              </div>
            </div>
            <ul className="mt-6 space-y-2">
              {DISTRIBUTION.map((row) => (
                <li key={row.stars} className="flex items-center gap-3 text-sm text-fg-2">
                  <span className="w-8">{row.stars}★</span>
                  <span className="h-px flex-1 bg-line">
                    <span
                      className="block h-px bg-fg-1"
                      style={{ width: `${row.pct}%` }}
                    />
                  </span>
                  <span className="w-10 text-right text-fg-3">{row.pct}%</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <p className="nfr-label text-fg-3">Fit</p>
              <div className="relative mt-4 h-px bg-line">
                <span className="absolute left-[58%] top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg-1 shadow-[var(--glow-sm)]" />
              </div>
              <div className="mt-2 flex justify-between text-[10px] uppercase tracking-[0.16em] text-fg-3">
                <span>Runs small</span>
                <span>True to size</span>
                <span>Runs big</span>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-6 flex flex-wrap gap-2">
              {(
                [
                  ["all", "All"],
                  ["photos", "With photos"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={cn(
                    "border px-3 py-2 nfr-label",
                    tab === key
                      ? "border-white bg-white text-black"
                      : "border-line-strong text-fg-1",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <ul className="space-y-8">
              {reviews.map((review) => (
                <li key={review.id} className="border-b border-line pb-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <Stars value={review.rating} />
                    {review.verified ? <Badge tone="outline">Verified buyer</Badge> : null}
                  </div>
                  <h3 className="mt-3 text-[15px] font-semibold text-fg-1">{review.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg-2">{review.body}</p>
                  <p className="mt-3 nfr-label text-fg-3">
                    {review.name} · Size {review.size} · {review.fit}
                  </p>
                  {review.photos?.length ? (
                    <div className="mt-4 flex gap-2">
                      {review.photos.map((src) => (
                        <div key={src} className="relative h-20 w-16 overflow-hidden bg-ink-900">
                          <Image src={src} alt="" fill className="object-cover" sizes="64px" />
                        </div>
                      ))}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <WriteReviewModal
        open={writeOpen}
        productName={productName}
        sizes={sizes}
        onClose={() => setWriteOpen(false)}
        onSubmitted={() => {
          setWriteOpen(false);
          setDoneOpen(true);
        }}
      />
      <ReviewSubmittedModal open={doneOpen} onClose={() => setDoneOpen(false)} />
    </section>
  );
}

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex gap-0.5 text-fg-1" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < value ? "text-fg-1" : "text-fg-disabled"}>
          ★
        </span>
      ))}
    </span>
  );
}

function WriteReviewModal({
  open,
  onClose,
  onSubmitted,
  productName,
  sizes,
}: {
  open: boolean;
  onClose: () => void;
  onSubmitted: () => void;
  productName: string;
  sizes: string[];
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [rating, setRating] = useState(4);
  const [fit, setFit] = useState(50);
  const [size, setSize] = useState(sizes[1] ?? sizes[0] ?? "M");

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const ratingLabel =
    rating >= 5 ? "Excellent" : rating >= 4 ? "Great" : rating >= 3 ? "Good" : "Okay";

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Write a review">
      <button type="button" className="absolute inset-0 bg-black/80" aria-label="Close" onClick={onClose} />
      <form
        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto border border-fg-1/40 bg-ink-1000 p-6 shadow-[var(--glow-outline)] md:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmitted();
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="nfr-label text-fg-3">Write a review</p>
            <h2 className="font-display mt-2 text-[28px] leading-none text-glow md:text-[36px]">
              {productName.replace(/^NFR\s+/i, "")}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center text-fg-1 focus-ring"
            aria-label="Close"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="mt-8">
          <p className="nfr-label text-fg-3">Your rating</p>
          <div className="mt-2 flex items-center gap-3">
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  className={cn("text-2xl", i < rating ? "text-fg-1" : "text-fg-disabled")}
                  onClick={() => setRating(i + 1)}
                  aria-label={`${i + 1} stars`}
                >
                  ★
                </button>
              ))}
            </div>
            <span className="text-sm text-fg-3">{ratingLabel}</span>
          </div>
        </div>

        <Field label="Headline" className="mt-6" htmlFor="review-headline">
          <Input id="review-headline" name="headline" required placeholder="Heavy, clean, perfect." />
        </Field>
        <Field label="Your review" className="mt-5" htmlFor="review-body">
          <TextArea
            id="review-body"
            name="body"
            required
            placeholder="Weight is serious and the black doesn't fade…"
          />
        </Field>

        <div className="mt-6">
          <p className="nfr-label text-fg-3">How does it fit?</p>
          <input
            type="range"
            min={0}
            max={100}
            value={fit}
            onChange={(e) => setFit(Number(e.target.value))}
            className="mt-4 w-full accent-white"
          />
          <div className="mt-1 flex justify-between text-[10px] uppercase tracking-[0.16em] text-fg-3">
            <span>Runs small</span>
            <span className={fit > 40 && fit < 60 ? "text-fg-1" : undefined}>True to size</span>
            <span>Runs big</span>
          </div>
        </div>

        <div className="mt-6">
          <p className="nfr-label text-fg-3">Size you bought</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={cn(
                  "min-h-10 min-w-10 border text-xs font-semibold",
                  size === s
                    ? "border-white bg-white text-black shadow-[var(--glow-sm)]"
                    : "border-line-strong text-fg-1",
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <Field label="Display name" className="mt-6" htmlFor="review-name">
          <Input id="review-name" name="name" required placeholder="Ahmed M." />
        </Field>

        <p className="mt-4 text-[12px] text-fg-3">
          Reviews are moderated. Yours will show after admin approval.
        </p>

        <Button type="submit" className="mt-6 w-full">
          Submit review
        </Button>
      </form>
    </div>
  );
}

function ReviewSubmittedModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <button type="button" className="absolute inset-0 bg-black/80" aria-label="Close" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md border border-fg-1/40 bg-ink-1000 p-8 text-center shadow-[var(--glow-outline)]">
        <p className="nfr-label text-fg-3">Review received</p>
        <h2 className="font-display mt-3 text-[36px] text-glow">In the queue</h2>
        <p className="mt-4 text-sm text-fg-3">
          Thanks — your review is pending admin approval before it goes live.
        </p>
        <Button type="button" className="mt-8" onClick={onClose}>
          Done
        </Button>
      </div>
    </div>
  );
}
