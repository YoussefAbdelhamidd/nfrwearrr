export default function BundleDetailLoading() {
  return (
    <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-14">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="aspect-[3/4] animate-pulse border border-line bg-ink-900 lg:col-span-7" />
        <div className="h-[520px] animate-pulse border border-line bg-ink-900 lg:col-span-5" />
      </div>
    </div>
  );
}
