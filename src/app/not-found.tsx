import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export default function NotFound() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="nfr-smoke nfr-smoke-top !opacity-30" />
        <div className="nfr-smoke nfr-smoke-bottom" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center px-[var(--gutter)] py-20 text-center md:py-28">
        <p className="nfr-label text-fg-3">Error 404 — Page not found</p>

        <div
          className="mt-8 flex items-center justify-center gap-2 font-display text-[clamp(72px,18vw,160px)] leading-none text-glow md:gap-4"
          aria-hidden
        >
          <span>4</span>
          <Image
            src="/brand/eye-of-horus.svg"
            alt=""
            width={120}
            height={92}
            className="w-[clamp(56px,12vw,120px)]"
            style={{ filter: "var(--glow-eye)" }}
            unoptimized
          />
          <span>4</span>
        </div>

        <h1 className="font-display nfr-display-m mt-6 text-glow">Lost in the smoke</h1>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-fg-3 md:text-[15px]">
          The page you&apos;re looking for doesn&apos;t exist or has moved. Try a search or
          head back to the drop.
        </p>

        <form
          action="/shop"
          method="get"
          className="mt-8 flex w-full max-w-md items-center gap-3 border border-line-strong bg-ink-950 px-4 focus-within:shadow-[var(--focus-ring)]"
        >
          <Icon name="search" className="text-fg-1" />
          <label className="sr-only" htmlFor="not-found-search">
            Search products
          </label>
          <input
            id="not-found-search"
            name="q"
            placeholder="Search products"
            className="min-h-12 w-full bg-transparent text-sm text-fg-1 outline-none placeholder:text-fg-disabled"
          />
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button href="/">Back to home</Button>
          <Button href="/shop" variant="secondary">
            Shop all
          </Button>
        </div>
      </div>
    </div>
  );
}
