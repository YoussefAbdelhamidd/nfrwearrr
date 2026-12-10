import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export default function NotFound() {
  return (
    <div className="relative overflow-hidden">
      <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-4xl flex-col items-center px-[var(--gutter)] pb-20 pt-12 text-center md:pb-28 md:pt-20">
        {/* Outlined "4 👁 4": grey fill, white stroke, soft neon glow */}
        <div
          className="flex items-center justify-center gap-1 md:gap-4"
          aria-hidden
        >
          <span className="nfr-404-digit">4</span>
          <Image
            src="/brand/eye-of-horus.svg"
            alt=""
            width={176}
            height={107}
            className="w-[clamp(60px,12.2vw,176px)]"
            style={{ filter: "var(--eye-filter)" }}
            unoptimized
          />
          <span className="nfr-404-digit">4</span>
        </div>

        <p className="nfr-label mt-8 text-fg-1 md:mt-10">Error 404 — Page not found</p>
        <h1 className="font-display nfr-display-s mt-4 text-glow">Lost in the smoke</h1>
        <p className="mt-5 max-w-[34ch] text-[15px] leading-relaxed text-fg-2 md:max-w-md">
          The page you&apos;re looking for doesn&apos;t exist or has moved. Try a search or
          head back to the drop.
        </p>

        <form
          action="/search"
          method="get"
          className="mt-8 flex w-full max-w-[420px] items-center border border-line-strong bg-ink-950/60 pl-4 pr-3 focus-within:shadow-[var(--focus-ring)]"
        >
          <label className="sr-only" htmlFor="not-found-search">
            Search products
          </label>
          <input
            id="not-found-search"
            name="q"
            placeholder="Search products"
            className="min-h-12 w-full bg-transparent text-sm text-fg-1 outline-none placeholder:text-fg-3"
          />
          <button
            type="submit"
            aria-label="Search"
            className="flex size-9 shrink-0 items-center justify-center text-fg-2 hover:text-fg-1 focus-ring"
          >
            <Icon name="search" size={16} />
          </button>
        </form>

        <div className="mt-6 flex w-full max-w-[420px] flex-col items-stretch gap-3 md:max-w-none md:flex-row md:justify-center">
          <Button href="/" className="shadow-[var(--glow-btn)] md:min-w-[180px]">
            Back to home
          </Button>
          <Button href="/shop" variant="secondary" className="shadow-[var(--glow-outline)] md:min-w-[150px]">
            Shop all
          </Button>
        </div>
      </div>
    </div>
  );
}
