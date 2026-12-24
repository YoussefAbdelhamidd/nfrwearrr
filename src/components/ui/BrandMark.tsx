import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

type Props = {
  className?: string;
  /** Kept for call-site compatibility; the full spray-paint logo always includes the NFR wordmark. */
  withWordmark?: boolean;
  href?: string | null;
  /** Rendered height of the logo in px (legacy eye-width prop; scaled up slightly for the new mark). */
  size?: number;
  /** Explicit rendered height in px; overrides `size`. */
  height?: number;
};

/** New NFR spray-paint logo (eye + NFR tag), 800×705 transparent WebP. */
const LOGO_W = 800;
const LOGO_H = 705;

export function BrandMark({ className, href = "/", size = 36, height }: Props) {
  const h = height ?? Math.round(size * 1.2);
  const w = Math.round((h * LOGO_W) / LOGO_H);
  const mark = (
    <span className={cn("inline-flex items-center text-fg-1", className)}>
      <Image
        src="/images/nfr-logo.webp"
        alt=""
        width={w}
        height={h}
        className="nfr-logo block shrink-0 select-none"
        style={{ width: w, height: h }}
        unoptimized
        priority={h >= 40}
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
