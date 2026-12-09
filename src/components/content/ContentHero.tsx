import Link from "next/link";
import { SmokeBand } from "@/components/ui/Atmosphere";
import { cn } from "@/lib/cn";

type Crumb = { label: string; href?: string };

export function ContentHero({
  title,
  crumbs,
  eyebrow,
  subtitle,
  centered,
  children,
  className,
}: {
  title: string;
  crumbs?: Crumb[];
  eyebrow?: string;
  subtitle?: string;
  centered?: boolean;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[360px]">
        <SmokeBand variant="top" />
      </div>
      <div
        className={cn(
          "relative z-10 mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pt-8 md:pt-10",
          centered && "text-center",
        )}
      >
        {crumbs?.length ? (
          <nav aria-label="Breadcrumb" className="nfr-label text-fg-3">
            {crumbs.map((c, i) => (
              <span key={`${c.label}-${i}`}>
                {i > 0 ? <span className="mx-2 text-fg-disabled">/</span> : null}
                {c.href ? (
                  <Link href={c.href} className="hover:text-fg-1">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-fg-2">{c.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}
        {eyebrow ? <p className="nfr-label mt-6 text-fg-3">{eyebrow}</p> : null}
        <h1
          className={cn(
            "font-display nfr-display-m text-glow",
            crumbs?.length || eyebrow ? "mt-4" : "mt-0",
            centered && "mx-auto",
          )}
        >
          {title}
        </h1>
        {subtitle ? (
          <p
            className={cn(
              "mt-4 max-w-xl text-sm leading-relaxed text-fg-2 md:text-[15px]",
              centered && "mx-auto",
            )}
          >
            {subtitle}
          </p>
        ) : null}
        {children}
      </div>
    </div>
  );
}
