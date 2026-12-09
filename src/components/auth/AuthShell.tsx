import Image from "next/image";
import { assets } from "@/data/assets";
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
    <div className="relative grid min-h-[calc(100svh-4rem)] overflow-hidden lg:min-h-[calc(100svh-72px-1px)] lg:grid-cols-2">
      {/* Mobile: slim photo strip under the header */}
      <div className="relative h-[92px] overflow-hidden border-b border-line lg:hidden">
        <Image
          src={assets.shop.authPortrait.src}
          alt=""
          fill
          className="object-cover object-[50%_18%]"
          sizes="100vw"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-1000/30 to-ink-1000/60" />
      </div>

      <aside className="relative hidden overflow-hidden border-r border-line lg:block">
        <Image
          src={assets.shop.authPortrait.src}
          alt={assets.shop.authPortrait.alt}
          fill
          className="object-cover object-[50%_30%]"
          sizes="50vw"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-1000 via-ink-1000/25 to-transparent" />
        <SmokeBand variant="hero" className="bottom-0 left-0 right-0 !absolute opacity-60" />
        <div className="absolute inset-x-0 bottom-0 p-10 xl:p-14">
          <p className="nfr-label text-fg-1">NFR Members</p>
          <p className="font-display mt-4 max-w-[7em] text-[clamp(44px,5.3vw,78px)] leading-[0.95] text-glow">
            Join the inner circle
          </p>
          <p className="mt-6 nfr-label text-fg-1">
            Early access · Order tracking · Wishlist
          </p>
        </div>
      </aside>

      <section className="relative flex flex-col justify-center px-5 py-10 md:px-12 lg:px-16 xl:px-20">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[320px]">
          <SmokeBand variant="bottom" className="!opacity-50" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[430px]">
          <p className="nfr-label text-fg-1">{eyebrow}</p>
          <h1 className="font-display nfr-display-s mt-3 text-glow">{title}</h1>
          {description ? (
            <p className="mt-4 text-sm leading-relaxed text-fg-2">{description}</p>
          ) : null}
          <div className="mt-6">{children}</div>
          {footer ? <div className="mt-6">{footer}</div> : null}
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
        className="min-h-12 cursor-not-allowed border border-line-strong nfr-label text-fg-1 opacity-70"
        title="Coming soon"
      >
        Continue with Google
      </button>
      <button
        type="button"
        disabled
        className="min-h-12 cursor-not-allowed border border-line-strong nfr-label text-fg-1 opacity-70"
        title="Coming soon"
      >
        Continue with Apple
      </button>
    </div>
  );
}
