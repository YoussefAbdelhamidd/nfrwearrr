import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const STEPS = [
  { id: 1, label: "Information" },
  { id: 2, label: "Shipping" },
  { id: 3, label: "Payment" },
  { id: 4, label: "Review" },
] as const;

export function CheckoutChrome({
  step,
  children,
}: {
  step: 1 | 2 | 3 | 4;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-ink-1000 text-fg-1">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-[var(--content-max)] items-center justify-between px-[var(--gutter)]">
          <Link href="/cart" className="inline-flex items-center gap-2 nfr-label text-fg-2 hover:text-fg-1">
            <Icon name="chevron-left" size={16} />
            Back to bag
          </Link>
          <BrandMark size={22} href="/" />
          <p className="inline-flex items-center gap-2 nfr-label text-fg-2">
            <Icon name="lock" size={14} />
            Secure checkout
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-8 md:py-10">
        <ol className="mb-10 flex flex-wrap items-center gap-3 md:gap-5">
          {STEPS.map((item, index) => {
            const done = item.id < step;
            const active = item.id === step;
            return (
              <li key={item.id} className="flex items-center gap-3 md:gap-5">
                {index > 0 ? <span className="hidden h-px w-8 bg-line sm:block" aria-hidden /> : null}
                <span className="inline-flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex size-7 items-center justify-center border text-[11px] font-semibold",
                      done && "border-white bg-white text-black",
                      active && "border-fg-1 text-fg-1 shadow-[var(--glow-sm)]",
                      !done && !active && "border-line text-fg-disabled",
                    )}
                  >
                    {done ? "✓" : item.id}
                  </span>
                  <span
                    className={cn(
                      "nfr-label",
                      active || done ? "text-fg-1" : "text-fg-disabled",
                    )}
                  >
                    {item.label}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
        {children}
      </div>
    </div>
  );
}
