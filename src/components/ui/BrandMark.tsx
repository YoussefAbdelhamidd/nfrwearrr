import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

type Props = {
  className?: string;
  /** Show wordmark next to the eye */
  withWordmark?: boolean;
  href?: string | null;
  size?: number;
};

export function BrandMark({
  className,
  withWordmark = true,
  href = "/",
  size = 36,
}: Props) {
  const mark = (
    <span className={cn("inline-flex items-center gap-3 text-fg-1", className)}>
      {withWordmark ? (
        <>
          <span className="font-display text-[22px] leading-none tracking-[0.06em] md:text-[26px]">
            NFR
          </span>
          <span
            className="h-[1.05em] w-px shrink-0 bg-fg-1/55"
            aria-hidden
          />
        </>
      ) : null}
      <Image
        src="/brand/eye-of-horus.svg"
        alt=""
        width={size}
        height={Math.round(size * 0.61)}
        className="nfr-eye shrink-0"
        style={{ filter: "var(--eye-filter)" }}
        unoptimized
        aria-hidden
      />
      <span className="sr-only">NFR home</span>
    </span>
  );

  if (href === null) return mark;

  return (
    <Link href={href} className="inline-flex focus-ring" aria-label="NFR home">
      {mark}
    </Link>
  );
}
