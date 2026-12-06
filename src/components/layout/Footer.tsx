import Link from "next/link";
import { footerLegal, primaryNav } from "@/data/navigation";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-background">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 md:grid-cols-2 lg:grid-cols-4 lg:px-16">
        <div>
          <p className="font-display text-3xl tracking-[0.08em] text-gold">NFR</p>
          <p className="mt-4 max-w-xs font-editorial text-base italic leading-relaxed text-muted">
            From Kemet to the streets — modern essentials rooted in heritage.
          </p>
        </div>
        <div>
          <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-gold-dark">
            Explore
          </p>
          <ul className="space-y-3">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm uppercase tracking-[0.12em] text-muted transition-colors hover:text-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-gold-dark">
            Support
          </p>
          <ul className="space-y-3">
            {footerLegal.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-muted transition-colors hover:text-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-gold-dark">
            Connect
          </p>
          <p className="text-sm leading-relaxed text-muted">
            Social and studio details pending verification. Reach us via the{" "}
            <Link href="/contact" className="text-gold underline-offset-4 hover:underline">
              contact form
            </Link>
            .
          </p>
        </div>
      </div>
      <div className="border-t border-border/60 px-5 py-5 text-center text-xs text-muted lg:px-16">
        © 2026 NFR. All rights reserved.
      </div>
    </footer>
  );
}
