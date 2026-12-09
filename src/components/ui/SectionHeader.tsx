import Link from "next/link";
import { cn } from "@/lib/cn";

/** Design section header: label, hairline rule filling the row, then an optional "View all →" link. */
export function SectionHeader({
  title,
  href,
  linkLabel = "View all →",
  as: Tag = "h2",
  className,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  as?: "h2" | "h3" | "p";
  className?: string;
}) {
  return (
    <div className={cn("mb-6 flex items-center gap-6 md:mb-8", className)}>
      <Tag className="nfr-label shrink-0 text-fg-1">{title}</Tag>
      <span className="h-px min-w-6 flex-1 bg-line-strong" aria-hidden />
      {href ? (
        <Link
          href={href}
          className="nfr-label flex min-h-11 shrink-0 items-center text-fg-2 transition-colors hover:text-fg-1"
        >
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}
