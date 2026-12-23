"use client";

import Image from "next/image";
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
import { ReviewsSkeleton } from "@/components/ui/Skeletons";

const PAGE = 3;

type Filter = "all" | "photos" | "5" | "4";

type Props = {
  productSlug: string;
  productName: string;
  sizes: string[];
};

/** Maps free-text fit labels from the API to 0 (runs small) … 100 (runs big). */
/** API fit values may be snake_case ("slightly_large") or free text. */
function fitLabel(fit: string) {
  const text = fit.replaceAll("_", " ").trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
}

function fitPosition(reviews: ReviewDto[]): number | null {
  const points: number[] = [];
  for (const r of reviews) {
    const f = r.fit.toLowerCase();
    const slight = f.includes("slight");
    if (f.includes("small")) points.push(slight ? 35 : 15);
    else if (f.includes("big") || f.includes("large")) points.push(slight ? 65 : 85);
    else if (f.includes("true")) points.push(50);
  }
  if (!points.length) return null;
  return Math.round(points.reduce((a, b) => a + b, 0) / points.length);
}

export function ProductReviews({ productSlug, productName, sizes }: Props) {
  const [payload, setPayload] = useState<ReviewsPayload>({
    average: 0,
    count: 0,
    distribution: [],
    reviews: [],
  });
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<"newest" | "highest">("newest");
  const [shown, setShown] = useState(PAGE);
  const [writeOpen, setWriteOpen] = useState(false);
  const [doneOpen, setDoneOpen] = useState(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    startTransition(() => {
      void getProductReviews(productSlug).then((next) => {
        setPayload(next);
        setLoaded(true);
      });
    });
  }, [productSlug]);

  const photoCount = payload.reviews.filter((r) => r.photos?.length).length;
  const filtered = payload.reviews.filter((r) =>
    filter === "photos"
      ? Boolean(r.photos?.length)
      : filter === "5" || filter === "4"
        ? r.rating === Number(filter)
        : true,
  );
  // API returns newest first.
  const sorted =
    sort === "highest" ? [...filtered].sort((a, b) => b.rating - a.rating) : filtered;
  const reviews = sorted.slice(0, shown);
  const fitPos = fitPosition(payload.reviews);
  const hasReviews = payload.count > 0;

  const chips: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    ...(photoCount ? [{ key: "photos" as const, label: `With photos (${photoCount})` }] : []),
    { key: "5", label: "5★" },
    { key: "4", label: "4★" },
  ];
  const chipClass = (active: boolean) =>
    cn(
      "min-h-9 border px-3 nfr-label transition-[box-shadow,background-color]",
      active
        ? "border-white bg-white text-black shadow-[var(--glow-sm)]"
        : "border-line-strong text-fg-1 hover:shadow-[var(--glow-outline)]",
    );

  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-12 md:py-16">
        <div className="flex items-center gap-4 md:gap-6">
          <h2 className="nfr-label shrink-0 text-[13px] text-fg-1">
            Reviews{hasReviews ? ` (${payload.count})` : ""}
          </h2>
          <span aria-hidden className="h-px flex-1 bg-line-strong" />
          <button
            type="button"
            onClick={() => setWriteOpen(true)}
            className="inline-flex min-h-11 shrink-0 items-center nfr-label text-fg-1 hover:text-fg-2 focus-ring"
          >
            Write a review →
          </button>
        </div>

        {!loaded ? (
          <div className="mt-8">
            <ReviewsSkeleton />
          </div>
        ) : !hasReviews ? (
          <div className="mt-8 border border-line p-8 text-center md:p-12">
            <p className="font-display text-[28px] leading-none text-glow">No reviews yet</p>
            <p className="mx-auto mt-3 max-w-sm text-sm text-fg-3">
              Be the first to review {productName.replace(/^NFR\s+/i, "")}.
            </p>
            <Button
              type="button"
              variant="secondary"
              className="mt-6"
              onClick={() => setWriteOpen(true)}
            >
              Write a review
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-14">
            <div className="min-w-0">
              <div className="flex items-center gap-4">
                <p className="font-display text-[64px] leading-none text-glow">
                  {hasReviews ? payload.average.toFixed(1) : "—"}
                </p>
                <div>
                  <Stars value={Math.round(payload.average || 0)} />
                  <p className="mt-1 text-sm text-fg-3">
                    {`Based on ${payload.count} review${payload.count === 1 ? "" : "s"}`}
                  </p>
                </div>
              </div>
              <ul className="mt-6 space-y-2" aria-label="Rating breakdown">
                {(payload.distribution.length
                  ? payload.distribution
                  : [5, 4, 3, 2, 1].map((stars) => ({ stars, pct: 0 }))
                ).map((row) => (
                  <li key={row.stars} className="flex items-center gap-3 text-sm text-fg-2">
                    <span className="w-4">{row.stars}</span>
                    <span className="h-[3px] flex-1 bg-line">
                      <span
                        className="block h-[3px] bg-fg-1 shadow-[var(--glow-sm)]"
                        style={{ width: `${row.pct}%` }}
                      />
                    </span>
                    <span className="w-10 text-end text-fg-3">{row.pct}%</span>
                  </li>
                ))}
              </ul>
              {fitPos !== null ? (
                <div className="mt-8">
                  <p className="nfr-label text-fg-3">Fit</p>
                  <div className="relative mt-4 h-px bg-line-strong">
                    <span
                      className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg-1 shadow-[var(--glow-sm)]"
                      style={{ left: `${fitPos}%` }}
                    />
                  </div>
                  <div className="mt-2 flex justify-between text-[10px] uppercase tracking-[0.16em] text-fg-3">
                    <span>Runs small</span>
                    <span>True</span>
                    <span>Runs big</span>
                  </div>
                </div>
              ) : null}
              <Button
                type="button"
                variant="secondary"
                className="mt-8 w-full"
                onClick={() => setWriteOpen(true)}
              >
                Write a review
              </Button>
            </div>

            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Filter reviews">
                {chips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={filter === chip.key}
                    onClick={() => {
                      setFilter(chip.key);
                      setShown(PAGE);
                    }}
                    className={chipClass(filter === chip.key)}
                  >
                    {chip.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSort((v) => (v === "newest" ? "highest" : "newest"))}
                  className={chipClass(false)}
                  aria-label={`Sort reviews: ${sort === "newest" ? "newest" : "highest rated"}`}
                >
                  Sort: {sort === "newest" ? "Newest" : "Highest"}
                </button>
              </div>

              {reviews.length === 0 ? (
                <p className="border-b border-line py-8 text-sm text-fg-3">
                  No reviews match this filter yet.
                </p>
              ) : (
                <ul>
                  {reviews.map((review) => (
                    <li key={review.id} className="border-b border-line py-6">
                      <Stars value={review.rating} />
                      <h3 className="mt-2 text-[15px] font-semibold text-fg-1">{review.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-fg-2">{review.body}</p>
                      {review.photos?.length ? (
                        <div className="mt-4 flex gap-2">
                          {review.photos.map((src) => (
                            <div
                              key={src}
                              className="relative size-[72px] overflow-hidden border border-line bg-ink-900"
                            >
                              <Image src={src} alt="" fill className="object-cover" sizes="72px" />
                            </div>
                          ))}
                        </div>
                      ) : null}
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        {review.verified ? (
                          <Badge tone="solid">
                            <span className="inline-flex items-center gap-1">
                              <Icon name="check" size={10} />
                              Verified buyer
                            </span>
                          </Badge>
                        ) : null}
                        <span className="text-[10px] uppercase tracking-[0.16em] text-fg-3">
                          {[review.name, review.size ? `Size ${review.size}` : "", fitLabel(review.fit)]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {shown < sorted.length ? (
                <div className="mt-6">
                  <Button type="button" variant="secondary" onClick={() => setShown((n) => n + PAGE)}>
                    Load more reviews
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        )}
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
          setPayload((prev) => {
            const count = prev.count + 1;
            const counts = new Map<number, number>();
            for (const r of [review, ...prev.reviews]) counts.set(r.rating, (counts.get(r.rating) ?? 0) + 1);
            return {
              count,
              average:
                prev.count === 0
                  ? review.rating
                  : Math.round(((prev.average * prev.count + review.rating) / count) * 10) / 10,
              distribution: [5, 4, 3, 2, 1].map((stars) => ({
                stars,
                pct: Math.round(((counts.get(stars) ?? 0) / count) * 100),
              })),
              reviews: [review, ...prev.reviews],
            };
          });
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

        <Button type="submit" className="mt-6 w-full" loading={busy} disabled={busy}>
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
