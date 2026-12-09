"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  getProductReviews,
  submitProductReview,
  type ReviewDto,
  type ReviewsPayload,
} from "@/app/actions/reviews";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input, TextArea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type Props = {
  productSlug: string;
  productName: string;
  sizes: string[];
};

export function ProductReviews({ productSlug, productName, sizes }: Props) {
  const [payload, setPayload] = useState<ReviewsPayload>({
    average: 0,
    count: 0,
    distribution: [],
    reviews: [],
  });
  const [tab, setTab] = useState<"all" | "photos">("all");
  const [writeOpen, setWriteOpen] = useState(false);
  const [doneOpen, setDoneOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    startTransition(() => {
      void getProductReviews(productSlug).then(setPayload);
    });
  }, [productSlug]);

  const reviews =
    tab === "photos" ? payload.reviews.filter((r) => r.photos?.length) : payload.reviews;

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
              <p className="font-display text-[64px] leading-none text-glow">
                {payload.count ? payload.average.toFixed(1) : "—"}
              </p>
              <div className="pb-2">
                <Stars value={Math.round(payload.average || 0)} />
                <p className="mt-1 text-sm text-fg-3">
                  {pending ? "Loading…" : `${payload.count} review${payload.count === 1 ? "" : "s"}`}
                </p>
              </div>
            </div>
            <ul className="mt-6 space-y-2">
              {(payload.distribution.length
                ? payload.distribution
                : [5, 4, 3, 2, 1].map((stars) => ({ stars, pct: 0 }))
              ).map((row) => (
                <li key={row.stars} className="flex items-center gap-3 text-sm text-fg-2">
                  <span className="w-8">{row.stars}★</span>
                  <span className="h-px flex-1 bg-line">
                    <span className="block h-px bg-fg-1" style={{ width: `${row.pct}%` }} />
                  </span>
                  <span className="w-10 text-right text-fg-3">{row.pct}%</span>
                </li>
              ))}
            </ul>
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

            {reviews.length === 0 ? (
              <p className="border border-line p-8 text-sm text-fg-3">
                No reviews yet. Be the first to write one.
              </p>
            ) : (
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
                      {review.name}
                      {review.size ? ` · Size ${review.size}` : ""}
                      {review.fit ? ` · ${review.fit}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <WriteReviewModal
        open={writeOpen}
        productSlug={productSlug}
        productName={productName}
        sizes={sizes}
        onClose={() => setWriteOpen(false)}
        onSubmitted={(review) => {
          setWriteOpen(false);
          setDoneOpen(true);
          setPayload((prev) => ({
            ...prev,
            count: prev.count + 1,
            average:
              prev.count === 0
                ? review.rating
                : Math.round(((prev.average * prev.count + review.rating) / (prev.count + 1)) * 10) /
                  10,
            reviews: [review, ...prev.reviews],
          }));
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
  productSlug,
  productName,
  sizes,
}: {
  open: boolean;
  onClose: () => void;
  onSubmitted: (review: ReviewDto) => void;
  productSlug: string;
  productName: string;
  sizes: string[];
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [rating, setRating] = useState(4);
  const [fit, setFit] = useState(50);
  const [size, setSize] = useState(sizes[1] ?? sizes[0] ?? "M");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const fitLabel = fit < 40 ? "Runs small" : fit > 60 ? "Runs big" : "True to size";
  const ratingLabel =
    rating >= 5 ? "Excellent" : rating >= 4 ? "Great" : rating >= 3 ? "Good" : "Okay";

  return (
    <div
      className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Write a review"
    >
      <button type="button" className="absolute inset-0 bg-black/80" aria-label="Close" onClick={onClose} />
      <form
        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto border border-fg-1/40 bg-ink-1000 p-6 shadow-[var(--glow-outline)] md:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          setBusy(true);
          setError(null);
          void submitProductReview(productSlug, {
            author_name: String(form.get("name") ?? "").trim(),
            rating,
            title: String(form.get("headline") ?? "").trim(),
            body: String(form.get("body") ?? "").trim(),
            size,
            fit: fitLabel,
          }).then((result) => {
            setBusy(false);
            if (!result.ok) {
              setError(result.message);
              return;
            }
            onSubmitted(result.review);
          });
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

        {error ? <p className="mt-4 text-sm text-fg-1">{error}</p> : null}

        <Button type="submit" className="mt-6 w-full" disabled={busy}>
          {busy ? "Submitting…" : "Submit review"}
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
    <div
      className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <button type="button" className="absolute inset-0 bg-black/80" aria-label="Close" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md border border-fg-1/40 bg-ink-1000 p-8 text-center shadow-[var(--glow-outline)]">
        <p className="nfr-label text-fg-3">Review received</p>
        <h2 className="font-display mt-3 text-[36px] text-glow">Thank you</h2>
        <p className="mt-4 text-sm text-fg-3">Your review is live on this product.</p>
        <Button type="button" className="mt-8" onClick={onClose}>
          Done
        </Button>
      </div>
    </div>
  );
}
