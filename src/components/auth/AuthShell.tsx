import Image from "next/image";
import Link from "next/link";
import { assets } from "@/data/assets";
import { BrandMark } from "@/components/ui/BrandMark";
import { SmokeBand } from "@/components/ui/Atmosphere";
import { cn } from "@/lib/cn";

export function AuthShell({
  eyebrow = "Welcome back",
  title,
  description,
  children,
  footer,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="relative grid min-h-[calc(100svh-7.5rem)] overflow-hidden lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden border-r border-line lg:block">
        <Image
          src={assets.home.editorialPortrait.src}
          alt={assets.home.editorialPortrait.alt}
          fill
          className="object-cover object-[60%_center]"
          sizes="50vw"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-1000 via-ink-1000/35 to-ink-1000/20" />
        <SmokeBand variant="hero" className="bottom-0 left-0 right-0 !absolute" />
        <div className="absolute inset-x-0 bottom-0 p-12">
          <p className="nfr-label text-fg-2">NFR Members</p>
          <p className="font-display nfr-display-s mt-3 max-w-[12ch] text-glow">
            Join the inner circle
          </p>
          <p className="mt-4 nfr-label text-fg-2">
            Early access · Order tracking · Wishlist
          </p>
        </div>
      </aside>

      <section className="relative flex flex-col justify-center px-6 py-12 md:px-12 lg:px-16 xl:px-20">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[280px]">
          <SmokeBand variant="bottom" className="!opacity-30" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[440px]">
          <div className="mb-8 lg:hidden">
            <BrandMark size={24} />
          </div>
          <p className="nfr-label text-fg-3">{eyebrow}</p>
          <h1 className="font-display nfr-display-s mt-3 text-glow">{title}</h1>
          {description ? (
            <p className="mt-4 text-sm leading-relaxed text-fg-3">{description}</p>
          ) : null}
          <div className="mt-8">{children}</div>
          {footer ? <div className="mt-8">{footer}</div> : null}
          <p className="mt-10 text-center text-sm text-fg-3 lg:text-left">
            <Link href="/" className="nfr-label text-fg-2 hover:text-fg-1">
              ← Back to NFR
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export function AuthDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-4", className)} aria-hidden>
      <span className="h-px flex-1 bg-line" />
      <span className="nfr-label text-fg-3">Or</span>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function AuthSocialButtons() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <button
        type="button"
        disabled
        className="min-h-12 border border-line-strong nfr-label text-fg-disabled"
        title="Coming soon"
      >
        Continue with Google
      </button>
      <button
        type="button"
        disabled
        className="min-h-12 border border-line-strong nfr-label text-fg-disabled"
        title="Coming soon"
      >
        Continue with Apple
      </button>
    </div>
  );
}
