export default function BundlesLoading() {
  return (
    <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-14">
      <div className="h-10 w-64 animate-pulse bg-ink-900" />
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
        <div className="aspect-[3/4] animate-pulse border border-line bg-ink-900" />
        <div className="aspect-[3/4] animate-pulse border border-line bg-ink-900" />
      </div>
    </div>
  );
}
