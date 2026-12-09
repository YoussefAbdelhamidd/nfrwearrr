import Link from "next/link";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { SmokeBand } from "@/components/ui/Atmosphere";

type Crumb = { label: string; href?: string };

export function AccountShell({
  title,
  crumbs,
  children,
}: {
  title: string;
  crumbs: Crumb[];
  children: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px]">
        <SmokeBand variant="top" />
      </div>

      <div className="relative z-10 mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-20 pt-8 md:pt-10">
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

        <h1 className="font-display mt-6 text-[clamp(28px,8.6vw,40px)] leading-[0.92] text-glow md:text-[clamp(40px,5vw,72px)]">
          {title}
        </h1>

        <div className="mt-10 grid gap-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="flex gap-2 overflow-x-auto pb-2 lg:block lg:overflow-visible lg:pb-0">
              <AccountSidebar />
            </div>
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
