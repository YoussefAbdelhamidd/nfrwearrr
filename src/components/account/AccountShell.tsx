import Link from "next/link";
import { cn } from "@/lib/cn";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { Icon } from "@/components/ui/Icon";

type Crumb = { label: string; href?: string };

export function AccountShell({
  title,
  crumbs,
  mobileBack,
  hideNavOnMobile = false,
  children,
}: {
  title: string;
  crumbs: Crumb[];
  /** Mobile-only "← Account" back link shown instead of the breadcrumb (matches the mobile design). */
  mobileBack?: { label: string; href: string };
  /** Hide the account nav on phones when the page already offers a back link to the account. */
  hideNavOnMobile?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden">
      <div className="relative z-10 mx-auto min-w-0 max-w-[var(--content-max)] px-[var(--gutter)] pb-20 pt-6 md:pt-10">
        {mobileBack ? (
          <Link
            href={mobileBack.href}
            className="nfr-label -my-3 -ml-2 inline-flex min-h-11 items-center gap-2 px-2 text-fg-3 hover:text-fg-1 md:hidden"
          >
            <Icon name="arrow-left" size={14} />
            {mobileBack.label}
          </Link>
        ) : null}
        <nav
          aria-label="Breadcrumb"
          className={cn("nfr-label text-fg-3", mobileBack && "hidden md:block")}
        >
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

        <h1 className="font-display mt-5 break-words md:mt-6 text-[clamp(28px,8.6vw,40px)] leading-[0.92] text-glow md:text-[clamp(40px,5vw,72px)]">
          {title}
        </h1>

        <div className="mt-6 grid gap-8 md:mt-10 md:gap-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14">
          <aside className={cn("min-w-0 lg:sticky lg:top-28 lg:self-start", hideNavOnMobile && "hidden lg:block")}>
            <div className="-mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] lg:mx-0 lg:overflow-visible lg:px-0">
              <AccountSidebar />
            </div>
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
