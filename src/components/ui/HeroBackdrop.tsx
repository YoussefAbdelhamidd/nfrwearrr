import Image from "next/image";
import { cn } from "@/lib/cn";
import { SmokeBand } from "@/components/ui/Atmosphere";

type Props = {
  src: string;
  alt: string;
  /** object-position — match reference focal points */
  position?: string;
  priority?: boolean;
  className?: string;
  /** Soft wash so live HTML covers baked screenshot text */
  fade?: "left" | "bottom" | "both" | "none";
  smoke?: boolean;
};

export function HeroBackdrop({
  src,
  alt,
  position = "center",
  priority,
  className,
  fade = "left",
  smoke = false,
}: Props) {
  return (
    <div className={cn("absolute inset-0 overflow-hidden bg-ink-1000", className)}>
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
              "linear-gradient(90deg,#000 0%,rgba(0,0,0,.92) 28%,rgba(0,0,0,.55) 48%,transparent 72%)",
          }}
        />
      ) : null}
      {fade === "bottom" || fade === "both" ? (
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg,rgba(0,0,0,.45) 0%,transparent 28%,transparent 55%,rgba(0,0,0,.75) 82%,#000 100%)",
          }}
        />
      ) : null}
      {smoke ? <SmokeBand variant="hero" className="bottom-0" /> : null}
    </div>
  );
}
