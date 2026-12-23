import {
  LoadingRegion,
  Shimmer,
  ShimmerButton,
  ShimmerField,
  ShimmerProductCard,
  ShimmerProductGrid,
  ShimmerText,
} from "@/components/ui/Shimmer";
import { cn } from "@/lib/cn";

/** Layout-accurate shimmer skeletons for every storefront route and section. */

const container = "mx-auto max-w-[var(--content-max)] px-[var(--gutter)]";

function Crumbs() {
  return <Shimmer className="h-3 w-32" />;
}

function LineRow() {
  return (
    <div className="flex gap-4 py-6 md:gap-6">
      <Shimmer className="h-28 w-24 shrink-0 md:h-32 md:w-28" />
      <div className="min-w-0 flex-1 space-y-3">
        <Shimmer className="h-3.5 w-2/3" />
        <Shimmer className="h-3 w-1/3" />
        <Shimmer className="mt-4 h-9 w-28" />
      </div>
      <Shimmer className="h-3.5 w-16 shrink-0" />
    </div>
  );
}

function SummaryBox({ rows = 4 }: { rows?: number }) {
  return (
    <div className="border border-line p-5 md:p-6">
      <Shimmer className="h-3 w-28" />
      <div className="mt-6 space-y-4">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex justify-between gap-4">
            <Shimmer className="h-3 w-24" />
            <Shimmer className="h-3 w-16" />
          </div>
        ))}
      </div>
      <ShimmerButton className="mt-6 w-full" />
    </div>
  );
}

/* ------------------------------- Home ------------------------------- */
export function HomeSkeleton() {
  return (
    <LoadingRegion label="Loading home">
      <section className="relative overflow-hidden border-b border-line md:min-h-[min(92vh,820px)]">
        <div className={`relative ${container} flex flex-col justify-start pb-10 pt-6 md:min-h-[min(92vh,820px)] md:justify-center md:pb-24 md:pt-20`}>
          <div className="max-w-[15.5rem] space-y-4 md:max-w-[24rem]">
            <Shimmer className="h-3 w-28" />
            <Shimmer className="h-12 w-full md:h-24" />
            <Shimmer className="h-12 w-4/5 md:h-24" />
            <Shimmer className="h-3 w-3/4" />
            <div className="flex max-w-[220px] flex-col gap-3 pt-3 md:max-w-none md:flex-row">
              <ShimmerButton className="w-full md:w-40" />
              <ShimmerButton className="w-full md:w-40" />
            </div>
          </div>
        </div>
      </section>
      <section className={`${container} py-14 md:py-20`}>
        <div className="mb-8 flex items-end justify-between border-b border-line pb-4">
          <Shimmer className="h-3 w-32" />
          <Shimmer className="h-3 w-16" />
        </div>
        <ShimmerProductGrid count={4} />
      </section>
      <section className={`${container} grid gap-6 pb-16 md:grid-cols-3`}>
        {[0, 1, 2].map((i) => (
          <div key={i} className="border border-line">
            <Shimmer className="aspect-[4/3] w-full" />
            <div className="space-y-3 p-5">
              <Shimmer className="h-5 w-2/3" />
              <ShimmerText lines={2} />
            </div>
          </div>
        ))}
      </section>
    </LoadingRegion>
  );
}

/* ------------------------------- Shop ------------------------------- */
export function ShopSkeleton({ collection = false }: { collection?: boolean }) {
  return (
    <LoadingRegion label={collection ? "Loading collection" : "Loading the shop"}>
      {collection ? (
        <section className="relative flex min-h-[600px] items-end overflow-hidden border-b border-line md:min-h-[620px]">
          <div className="nfr-shimmer-overlay absolute inset-0 bg-ink-950" />
          <div className={`relative ${container} w-full space-y-4 pb-10 pt-24 md:pb-14`}>
            <Crumbs />
            <Shimmer className="h-3 w-24" />
            <Shimmer className="h-16 w-3/4 max-w-xl md:h-32" />
            <Shimmer className="h-3 w-40" />
          </div>
        </section>
      ) : (
        <section className={`${container} pb-6 pt-10 md:pb-8 md:pt-12`}>
          <Crumbs />
          <Shimmer className="mt-6 h-12 w-48 md:h-20 md:w-72" />
          <Shimmer className="mt-3 h-3 w-64 max-w-full" />
          <div className="mt-8 flex flex-wrap gap-2">
            {[64, 88, 80, 96, 72].map((w, i) => (
              <Shimmer key={i} className="h-9 border border-line" style={{ width: w }} />
            ))}
          </div>
        </section>
      )}
      <section className={`${container} pb-10 md:pb-12`}>
        <div className="mb-6 mt-6 flex items-center justify-between gap-4 border-y border-line py-3">
          <Shimmer className="h-4 w-24" />
          <Shimmer className="h-4 w-20" />
          <Shimmer className="h-4 w-24" />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12">
          <aside className="hidden space-y-8 lg:block">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-3 border-b border-line pb-6">
                <Shimmer className="h-3 w-24" />
                <ShimmerText lines={4} />
              </div>
            ))}
          </aside>
          <ShimmerProductGrid count={6} className="lg:grid-cols-3" />
        </div>
      </section>
    </LoadingRegion>
  );
}

/* ---------------------------- Collections --------------------------- */
export function CollectionsSkeleton() {
  return (
    <LoadingRegion label="Loading collections">
      <div className={`${container} pb-16 pt-10 md:pt-12`}>
        <Crumbs />
        <Shimmer className="mt-6 h-12 w-64 md:h-20 md:w-96" />
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="relative border border-line">
              <Shimmer className="aspect-[4/5] w-full md:aspect-[4/3]" />
              <div className="absolute inset-x-0 bottom-0 space-y-3 p-6">
                <Shimmer className="h-7 w-1/2" />
                <Shimmer className="h-3 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </LoadingRegion>
  );
}

/* ------------------------------ Product ----------------------------- */
export function ProductSkeleton() {
  return (
    <LoadingRegion label="Loading product">
      <div className={`${container} py-4`}>
        <Crumbs />
      </div>
      <div className="mx-auto grid max-w-[var(--content-max)] grid-cols-[minmax(0,1fr)] gap-6 px-[var(--gutter)] pb-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:py-10">
        <div className="relative -mx-[var(--gutter)] lg:hidden">
          <Shimmer className="aspect-[4/5] w-full" />
        </div>
        <div className="hidden min-w-0 gap-3 lg:grid lg:grid-cols-[72px_1fr]">
          <div className="order-2 flex gap-2 lg:order-1 lg:flex-col">
            {[0, 1, 2, 3].map((i) => (
              <Shimmer key={i} className="h-20 w-16 shrink-0 border border-line" />
            ))}
          </div>
          <Shimmer className="order-1 aspect-[4/5] lg:order-2 lg:aspect-auto lg:min-h-[640px]" />
        </div>
        <div className="min-w-0 space-y-5">
          <Shimmer className="h-3 w-24" />
          <Shimmer className="h-10 w-4/5 md:h-14" />
          <Shimmer className="h-5 w-28" />
          <ShimmerText lines={3} />
          <div className="space-y-3 pt-3">
            <Shimmer className="h-3 w-16" />
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <Shimmer key={i} className="size-9 rounded-full" />
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <Shimmer className="h-3 w-16" />
            <div className="grid grid-cols-5 gap-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <Shimmer key={i} className="h-11 border border-line" />
              ))}
            </div>
          </div>
          <ShimmerButton className="w-full" />
          <ShimmerButton className="w-full" />
          <div className="space-y-4 border-t border-line pt-5">
            {[0, 1, 2].map((i) => (
              <Shimmer key={i} className="h-4 w-full" />
            ))}
          </div>
        </div>
      </div>
      <section className={`${container} py-12`}>
        <Shimmer className="mb-8 h-3 w-36" />
        <ShimmerProductGrid count={4} />
      </section>
    </LoadingRegion>
  );
}

export function ReviewsSkeleton() {
  return (
    <LoadingRegion label="Loading reviews" className="grid gap-8 md:grid-cols-[260px_minmax(0,1fr)]">
      <div className="space-y-4">
        <Shimmer className="h-16 w-24" />
        <Shimmer className="h-3 w-32" />
        <div className="space-y-2 pt-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <Shimmer key={i} className="h-2 w-full" />
          ))}
        </div>
      </div>
      <div className="space-y-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-3 border-b border-line pb-6">
            <div className="flex items-center gap-3">
              <Shimmer className="size-9 rounded-full" />
              <Shimmer className="h-3 w-28" />
            </div>
            <ShimmerText lines={2} />
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

/* -------------------------------- Cart ------------------------------ */
export function CartSkeleton() {
  return (
    <LoadingRegion label="Loading bag" className={`${container} py-10 md:py-12`}>
      <Crumbs />
      <Shimmer className="mt-6 h-10 w-56 md:h-14" />
      <Shimmer className="mt-4 h-3 w-64 max-w-full" />
      <Shimmer className="mt-3 h-px max-w-md" />
      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:gap-12">
        <div className="divide-y divide-line border-y border-line">
          <LineRow />
          <LineRow />
        </div>
        <SummaryBox />
      </div>
    </LoadingRegion>
  );
}

export function CartDrawerSkeleton() {
  return (
    <LoadingRegion label="Loading bag" className="divide-y divide-line">
      <LineRow />
      <LineRow />
    </LoadingRegion>
  );
}

/* ------------------------------ Checkout ---------------------------- */
export function CheckoutSkeleton({ chrome = false }: { chrome?: boolean }) {
  const body = (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-14">
      <div className="space-y-5">
        <Shimmer className="h-6 w-48" />
        <div className="grid gap-5 sm:grid-cols-2">
          <ShimmerField />
          <ShimmerField />
        </div>
        <ShimmerField />
        <ShimmerField />
        <div className="grid gap-5 sm:grid-cols-2">
          <ShimmerField />
          <ShimmerField />
        </div>
        <ShimmerButton className="w-full sm:w-56" />
      </div>
      <SummaryBox rows={3} />
    </div>
  );
  return (
    <LoadingRegion label="Loading checkout">
      {chrome ? (
        <div className="min-h-screen bg-ink-1000">
          <div className="border-b border-line">
            <div className={`${container} flex h-16 items-center justify-between`}>
              <Shimmer className="h-3 w-24" />
              <Shimmer className="h-5 w-16" />
              <Shimmer className="h-3 w-28" />
            </div>
          </div>
          <div className={`${container} py-8 md:py-10`}>
            <div className="mb-10 flex flex-wrap gap-5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-2">
                  <Shimmer className="size-7" />
                  <Shimmer className="h-3 w-16" />
                </div>
              ))}
            </div>
            {body}
          </div>
        </div>
      ) : (
        body
      )}
    </LoadingRegion>
  );
}

export function OrderConfirmationSkeleton() {
  return (
    <LoadingRegion label="Loading order" className={`${container} py-16`}>
      <div className="mx-auto max-w-2xl space-y-6 text-center">
        <Shimmer className="mx-auto size-14 rounded-full" />
        <Shimmer className="mx-auto h-10 w-3/4 md:h-14" />
        <Shimmer className="mx-auto h-3 w-1/2" />
      </div>
      <div className="mx-auto mt-12 max-w-2xl space-y-4 border border-line p-6">
        <LineRow />
        <LineRow />
        <div className="space-y-3 pt-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex justify-between">
              <Shimmer className="h-3 w-24" />
              <Shimmer className="h-3 w-16" />
            </div>
          ))}
        </div>
      </div>
    </LoadingRegion>
  );
}

/* ------------------------------ Account ----------------------------- */
export function AccountSidebarSkeleton() {
  return (
    <div aria-hidden className="flex w-max min-w-full gap-1 lg:w-auto lg:min-w-0 lg:flex-col">
      {[72, 60, 68, 80, 60, 76, 64].map((w, i) => (
        <Shimmer key={i} className="h-11 shrink-0" style={{ width: w + 24 }} />
      ))}
    </div>
  );
}

export function AccountSkeleton({
  variant = "cards",
  shell = true,
}: {
  variant?: "cards" | "list" | "grid" | "form";
  /** Include the account page chrome (breadcrumb, title, sidebar). */
  shell?: boolean;
}) {
  let body: React.ReactNode;
  if (variant === "list") {
    body = (
      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-wrap items-center gap-4 border border-line p-5">
            <div className="min-w-0 flex-1 space-y-3">
              <Shimmer className="h-3.5 w-32" />
              <Shimmer className="h-3 w-48 max-w-full" />
            </div>
            <Shimmer className="h-6 w-20" />
            <Shimmer className="h-3.5 w-16" />
          </div>
        ))}
      </div>
    );
  } else if (variant === "grid") {
    body = (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <ShimmerProductCard key={i} />
        ))}
      </div>
    );
  } else if (variant === "form") {
    body = (
      <div className="max-w-xl space-y-5 border border-line p-5 md:p-6">
        <ShimmerField />
        <ShimmerField />
        <ShimmerField />
        <ShimmerButton />
      </div>
    );
  } else {
    body = (
      <div className="grid gap-5 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={cn("space-y-4 border border-line p-5", i === 1 && "md:col-span-1")}>
            <div className="flex justify-between">
              <Shimmer className="h-3 w-24" />
              <Shimmer className="h-3 w-14" />
            </div>
            <ShimmerText lines={2} />
            <div className="flex gap-3">
              <Shimmer className="size-16" />
              <Shimmer className="size-16" />
              <Shimmer className="size-16" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!shell) return <LoadingRegion label="Loading account">{body}</LoadingRegion>;

  return (
    <LoadingRegion label="Loading account" className="relative overflow-hidden">
      <div className={`${container} pb-20 pt-6 md:pt-10`}>
        <Crumbs />
        <Shimmer className="mt-5 h-9 w-56 md:mt-6 md:h-16 md:w-80" />
        <div className="mt-6 grid gap-8 md:mt-10 md:gap-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14">
          <aside className="min-w-0">
            <AccountSidebarSkeleton />
          </aside>
          <div className="min-w-0">{body}</div>
        </div>
      </div>
    </LoadingRegion>
  );
}

export function OrderDetailSkeleton() {
  return (
    <AccountSkeletonShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border border-line p-5">
          <div className="space-y-3">
            <Shimmer className="h-3 w-24" />
            <Shimmer className="h-6 w-40" />
          </div>
          <Shimmer className="h-7 w-24" />
        </div>
        <Shimmer className="h-16 w-full" />
        <div className="divide-y divide-line border-y border-line">
          <LineRow />
          <LineRow />
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-3 border border-line p-5">
              <Shimmer className="h-3 w-20" />
              <ShimmerText lines={3} />
            </div>
          ))}
        </div>
      </div>
    </AccountSkeletonShell>
  );
}

function AccountSkeletonShell({ children }: { children: React.ReactNode }) {
  return (
    <LoadingRegion label="Loading order" className="relative overflow-hidden">
      <div className={`${container} pb-20 pt-6 md:pt-10`}>
        <Crumbs />
        <Shimmer className="mt-5 h-9 w-56 md:mt-6 md:h-16 md:w-80" />
        <div className="mt-6 grid gap-8 md:mt-10 md:gap-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14">
          <aside className="min-w-0">
            <AccountSidebarSkeleton />
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </LoadingRegion>
  );
}

/* -------------------------------- Auth ------------------------------ */
export function AuthFormSkeleton({ fields = 2 }: { fields?: number }) {
  return (
    <div aria-hidden className="space-y-5">
      {Array.from({ length: fields }).map((_, i) => (
        <ShimmerField key={i} />
      ))}
      <ShimmerButton className="w-full" />
      <Shimmer className="mx-auto h-3 w-40" />
    </div>
  );
}

export function AuthSkeleton({ fields = 2 }: { fields?: number }) {
  return (
    <LoadingRegion label="Loading">
      <div className="relative grid min-h-[calc(100svh-4rem)] overflow-hidden lg:min-h-[calc(100svh-72px-1px)] lg:grid-cols-2">
        <div className="nfr-shimmer-image relative h-[92px] border-b border-line lg:hidden" />
        <aside className="nfr-shimmer-overlay relative hidden border-e border-line bg-ink-950 lg:block" />
        <section className="relative flex flex-col justify-center px-5 py-10 md:px-12 lg:px-16 xl:px-20">
          <div className="relative z-10 mx-auto w-full max-w-[430px]">
            <Shimmer className="h-3 w-28" />
            <Shimmer className="mt-3 h-10 w-48 md:h-14" />
            <div className="mt-6">
              <AuthFormSkeleton fields={fields} />
            </div>
          </div>
        </section>
      </div>
    </LoadingRegion>
  );
}

/* ------------------------------ Content ----------------------------- */
export function ContentSkeleton({
  hero = true,
  variant = "text",
}: {
  hero?: boolean;
  variant?: "text" | "accordion" | "cards" | "form" | "table";
}) {
  return (
    <LoadingRegion label="Loading page">
      {hero ? (
        <section className="border-b border-line">
          <div className={`${container} space-y-4 py-12 md:py-16`}>
            <Crumbs />
            <Shimmer className="h-12 w-2/3 max-w-lg md:h-20" />
            <Shimmer className="h-3 w-1/2 max-w-md" />
          </div>
        </section>
      ) : null}
      <div className={`${container} py-12 md:py-16`}>
        {variant === "accordion" ? (
          <div className="mx-auto max-w-3xl divide-y divide-line border-y border-line">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between py-5">
                <Shimmer className="h-4 w-2/3" />
                <Shimmer className="size-4" />
              </div>
            ))}
          </div>
        ) : variant === "cards" ? (
          <div className="grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="border border-line">
                <Shimmer className="aspect-[4/3] w-full" />
                <div className="space-y-3 p-5">
                  <Shimmer className="h-5 w-2/3" />
                  <ShimmerText lines={2} />
                </div>
              </div>
            ))}
          </div>
        ) : variant === "form" ? (
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div className="space-y-5">
              <ShimmerText lines={4} />
              <div className="space-y-3 border border-line p-5">
                <Shimmer className="h-3 w-24" />
                <ShimmerText lines={2} />
              </div>
            </div>
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <ShimmerField />
                <ShimmerField />
              </div>
              <ShimmerField />
              <div aria-hidden className="space-y-2">
                <span className="nfr-shimmer-text block w-24" />
                <Shimmer className="h-36 w-full border border-line" />
              </div>
              <ShimmerButton className="w-full" />
            </div>
          </div>
        ) : variant === "table" ? (
          <div className="space-y-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Shimmer key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-8">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-4">
                <Shimmer className="h-6 w-1/2" />
                <ShimmerText lines={4} />
              </div>
            ))}
          </div>
        )}
      </div>
    </LoadingRegion>
  );
}

export function AboutSkeleton() {
  return (
    <LoadingRegion label="Loading about">
      <section className="relative flex min-h-[70vh] items-end overflow-hidden border-b border-line">
        <div className="nfr-shimmer-overlay absolute inset-0 bg-ink-950" />
        <div className={`relative ${container} w-full space-y-4 pb-16 pt-28`}>
          <Shimmer className="h-3 w-24" />
          <Shimmer className="h-14 w-3/4 max-w-xl md:h-24" />
          <Shimmer className="h-14 w-1/2 max-w-md md:h-24" />
        </div>
      </section>
      <section className={`${container} grid gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24`}>
        <Shimmer className="h-12 w-3/4 md:h-16" />
        <ShimmerText lines={6} />
      </section>
      <section className="border-y border-line">
        <div className={`${container} grid gap-10 py-14 md:grid-cols-3 md:gap-8`}>
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-4 border-t border-line pt-6">
              <Shimmer className="h-3 w-10" />
              <Shimmer className="h-6 w-2/3" />
              <ShimmerText lines={3} />
            </div>
          ))}
        </div>
      </section>
      <section className={`${container} grid gap-6 py-16 md:grid-cols-3`}>
        {[0, 1, 2].map((i) => (
          <Shimmer key={i} className="aspect-[4/3] w-full border border-line" />
        ))}
      </section>
    </LoadingRegion>
  );
}

/* ------------------------------ Journal ----------------------------- */
export function JournalSkeleton() {
  return (
    <LoadingRegion label="Loading the journal">
      <div className={`${container} pb-16 pt-10 md:pt-12`}>
        <Crumbs />
        <Shimmer className="mt-6 h-12 w-56 md:h-20 md:w-80" />
        <div className="mt-10 grid gap-6 border border-line md:grid-cols-2">
          <Shimmer className="aspect-[4/3] w-full" />
          <div className="space-y-4 p-6 md:self-center">
            <Shimmer className="h-3 w-24" />
            <Shimmer className="h-8 w-4/5" />
            <ShimmerText lines={3} />
          </div>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="border border-line">
              <Shimmer className="aspect-[4/3] w-full" />
              <div className="space-y-3 p-5">
                <Shimmer className="h-3 w-20" />
                <Shimmer className="h-5 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </LoadingRegion>
  );
}

export function ArticleSkeleton() {
  return (
    <LoadingRegion label="Loading article">
      <section className="relative flex min-h-[60vh] items-end overflow-hidden border-b border-line">
        <div className="nfr-shimmer-overlay absolute inset-0 bg-ink-950" />
        <div className={`relative ${container} w-full space-y-4 pb-12`}>
          <Crumbs />
          <Shimmer className="h-3 w-24" />
          <Shimmer className="h-12 w-4/5 max-w-2xl md:h-20" />
        </div>
      </section>
      <div className="mx-auto max-w-3xl space-y-5 px-[var(--gutter)] py-12 md:py-16">
        <ShimmerText lines={6} />
        <Shimmer className="aspect-[16/9] w-full" />
        <ShimmerText lines={5} />
      </div>
    </LoadingRegion>
  );
}

/* ------------------------------ Search ------------------------------ */
export function SearchSkeleton() {
  return (
    <LoadingRegion label="Loading search" className={`${container} pb-16 pt-8 md:pt-10`}>
      <Crumbs />
      <Shimmer className="mt-8 h-10 w-40 md:h-14" />
      <Shimmer className="mt-6 h-12 w-full border border-line" />
      <div className="mt-8">
        <ShimmerProductGrid count={8} />
      </div>
    </LoadingRegion>
  );
}

export function SearchResultsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <LoadingRegion label="Searching" className="grid grid-cols-2 gap-4 md:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex gap-3">
          <Shimmer className="aspect-[3/4] w-20 shrink-0" />
          <div className="flex-1 space-y-2 pt-1">
            <Shimmer className="h-3 w-4/5" />
            <Shimmer className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </LoadingRegion>
  );
}

/* ------------------------------- Track ------------------------------ */
export function TrackSkeleton() {
  return (
    <LoadingRegion label="Loading tracking" className={`${container} py-12 md:py-16`}>
      <div className="mx-auto max-w-2xl space-y-5">
        <Crumbs />
        <Shimmer className="h-12 w-2/3 md:h-16" />
        <Shimmer className="h-3 w-1/2" />
        <div className="flex flex-col gap-3 pt-4 sm:flex-row">
          <Shimmer className="h-12 flex-1 border border-line" />
          <ShimmerButton className="w-full sm:w-[140px]" />
        </div>
      </div>
    </LoadingRegion>
  );
}

/* -------------------------- Header / Footer ------------------------- */
export function HeaderSkeleton() {
  return (
    <div aria-hidden className="border-b border-line bg-ink-1000">
      <div className="nfr-shimmer-overlay h-9 border-b border-line" />
      <div className={`${container} flex h-16 items-center justify-between lg:h-[72px]`}>
        <div className="hidden gap-6 lg:flex">
          {[0, 1, 2, 3].map((i) => (
            <Shimmer key={i} className="h-3 w-16" />
          ))}
        </div>
        <Shimmer className="size-6 lg:hidden" />
        <Shimmer className="h-6 w-16" />
        <div className="flex gap-4">
          {[0, 1, 2].map((i) => (
            <Shimmer key={i} className="size-6" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function FooterSkeleton() {
  return (
    <div aria-hidden className="border-t border-line">
      <div className={`${container} grid gap-10 py-14 md:grid-cols-4`}>
        <div className="space-y-4">
          <Shimmer className="h-6 w-20" />
          <ShimmerText lines={2} />
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-3">
            <Shimmer className="h-3 w-20" />
            <ShimmerText lines={4} />
          </div>
        ))}
      </div>
    </div>
  );
}
