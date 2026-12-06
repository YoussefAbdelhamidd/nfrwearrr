import Image from "next/image";
import Link from "next/link";
import { assets } from "@/data/assets";
import { Icon } from "@/components/ui/Icon";

export function AuthShell({
  eyebrow = "NFR — ACCOUNT",
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100svh-72px)] lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden lg:block">
        <Image
          src={assets.home.templeComposite.src}
          alt={assets.home.templeComposite.alt}
          fill
          className="object-cover object-[55%_center]"
          sizes="50vw"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        <div className="absolute bottom-16 left-16 right-16">
          <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
            NFR — HERITAGE IN MOTION
          </p>
          <p className="mt-3 font-display text-[48px] leading-[0.98] text-gold">
            FROM KEMET
            <br />
            TO THE STREETS
          </p>
        </div>
      </aside>

      <section className="flex flex-col justify-center px-6 py-12 md:px-16 lg:px-[90px]">
        <div className="mx-auto w-full max-w-[540px]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.14em] text-gold"
          >
            <Icon name="arrow-left" size={14} />
            Back to NFR
          </Link>
          <p className="mt-8 text-[11px] uppercase tracking-[0.2em] text-gold">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-display text-[44px] leading-none text-gold md:text-[48px]">
            {title}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted">{description}</p>
          <div className="mt-8">{children}</div>
        </div>

        <div className="relative mx-auto mt-12 h-44 w-full max-w-sm overflow-hidden lg:hidden">
          <Image
            src={assets.home.templeComposite.src}
            alt=""
            fill
            className="object-cover object-center opacity-90"
            sizes="390px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>
      </section>
    </div>
  );
}
