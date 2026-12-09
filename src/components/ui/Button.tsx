import Link from "next/link";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "outline" | "filled" | "ghost" | "text";

const variants: Record<Variant, string> = {
  primary:
    "border border-white bg-white text-black hover:shadow-[var(--glow-btn)] focus-visible:shadow-[var(--glow-btn)]",
  filled:
    "border border-white bg-white text-black hover:shadow-[var(--glow-btn)] focus-visible:shadow-[var(--glow-btn)]",
  secondary:
    "border border-white/80 bg-transparent text-white hover:bg-white hover:text-black hover:shadow-[var(--glow-outline)] focus-visible:shadow-[var(--glow-outline)]",
  outline:
    "border border-white/80 bg-transparent text-white hover:bg-white hover:text-black hover:shadow-[var(--glow-outline)] focus-visible:shadow-[var(--glow-outline)]",
  ghost: "border border-transparent text-white hover:text-fg-2",
  text: "border border-transparent px-0 text-white underline-offset-4 hover:underline",
};

type Common = {
  children: React.ReactNode;
  className?: string;
  variant?: Variant;
  loading?: boolean;
};

type ButtonAsButton = Common &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type ButtonAsLink = Common & {
  href: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

function Spinner() {
  return (
    <span
      className="inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
      aria-hidden
    />
  );
}

export function Button({
  children,
  className,
  variant = "primary",
  loading = false,
  ...props
}: ButtonAsButton | ButtonAsLink) {
  const classes = cn(
    "inline-flex min-h-12 items-center justify-center gap-2 px-6 font-sans text-[12px] font-semibold uppercase tracking-[0.16em] transition-[box-shadow,background-color,color,opacity] duration-[var(--dur-fast)] ease-[var(--ease)] focus-visible:outline-none disabled:cursor-not-allowed disabled:border-line disabled:bg-ink-900 disabled:text-fg-disabled disabled:shadow-none md:min-h-[48px] md:text-[13px]",
    variants[variant],
    className,
  );

  if ("href" in props && props.href) {
    const { href, onClick } = props;
    return (
      <Link href={href} className={classes} onClick={onClick}>
        {children}
      </Link>
    );
  }

  const buttonProps = props as ButtonAsButton;
  return (
    <button
      type={buttonProps.type ?? "button"}
      className={classes}
      disabled={buttonProps.disabled || loading}
      aria-busy={loading || undefined}
      {...buttonProps}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}
