import Link from "next/link";
import { announcement } from "@/data/navigation";

export function AnnouncementBar() {
  return (
    <div className="relative z-[60] border-b border-line bg-ink-1000/80">
      <Link
        href={announcement.href}
        className="mx-auto flex min-h-9 max-w-[var(--content-max)] items-center justify-center px-4 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-fg-2 transition-colors hover:text-fg-1 md:text-[11px]"
      >
        {announcement.text}
        <span aria-hidden className="ms-2">
          →
        </span>
      </Link>
    </div>
  );
}
