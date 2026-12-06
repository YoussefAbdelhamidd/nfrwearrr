import Image from "next/image";
import { cn } from "@/lib/cn";

type Props = {
  src: string;
  alt: string;
  /** object-position — match reference focal points */
  position?: string;
  priority?: boolean;
  className?: string;
  /** Soft left wash so live HTML covers baked screenshot text */
  fade?: "left" | "bottom" | "both" | "none";
};

export function HeroBackdrop({
  src,
  alt,
  position = "center",
  priority,
  className,
  fade = "left",
}: Props) {
  return (
    <div className={cn("absolute inset-0 overflow-hidden bg-background", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        className="object-cover"
        style={{ objectPosition: position }}
        sizes="100vw"
      />
      {fade === "left" || fade === "both" ? (
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg,#080808 0%,rgba(8,8,8,.92) 28%,rgba(8,8,8,.55) 48%,transparent 72%)",
          }}
        />
      ) : null}
      {fade === "bottom" || fade === "both" ? (
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg,rgba(8,8,8,.45) 0%,transparent 28%,transparent 55%,rgba(8,8,8,.75) 82%,#080808 100%)",
          }}
        />
      ) : null}
    </div>
  );
}
