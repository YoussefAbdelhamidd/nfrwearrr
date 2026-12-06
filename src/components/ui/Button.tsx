import Link from "next/link";
import { cn } from "@/lib/cn";

type Variant = "outline" | "filled" | "ghost";

const variants: Record<Variant, string> = {
  outline:
    "border border-gold text-gold hover:bg-gold hover:text-background",
  filled: "border border-gold bg-gold text-background hover:bg-gold-light",
  ghost: "border border-transparent text-gold hover:text-gold-light",
};

type Common = {
  children: React.ReactNode;
  className?: string;
  variant?: Variant;
};

type ButtonAsButton = Common &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type ButtonAsLink = Common & {
  href: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

export function Button({
  children,
  className,
  variant = "outline",
  ...props
}: ButtonAsButton | ButtonAsLink) {
  const classes = cn(
    "inline-flex min-h-[46px] items-center justify-center gap-2 px-6 text-[12px] uppercase tracking-[0.16em] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[48px] md:text-[13px]",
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
    <button type={buttonProps.type ?? "button"} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
