import Image from "next/image";
import { assets } from "@/data/assets";
import { cn } from "@/lib/cn";

type Placement = "home" | "page" | "product";

const placements: Record<Placement, string> = {
  /** Home hero — right, behind the hoodie (mobile: top-right; desktop: larger) */
  home: "z-[1] end-[-20%] top-[4%] w-[min(105vw,440px)] opacity-[0.5] md:end-[-6%] md:top-[46%] md:w-[min(68vw,980px)] md:-translate-y-1/2 md:opacity-[0.55]",
  /** Generic page / collection heroes */
  page: "z-[1] end-[-8%] top-[48%] w-[min(70vw,480px)] -translate-y-1/2 opacity-[0.28] md:end-[-4%] md:top-[42%] md:w-[min(38vw,560px)] md:opacity-[0.36]",
  /** Product gallery — top-right, stacked above the product image (z-2), below gallery controls (z-10) */
  product:
    "end-[-4%] top-[8%] z-[3] w-[min(45%,300px)] opacity-[0.55] md:end-[-2%] md:top-[6%] md:w-[min(72%,560px)] md:opacity-[0.62]",
};

type Props = {
  placement?: Placement;
  className?: string;
  priority?: boolean;
};

/** Textured metallic Eye of Horus layer for heroes and product galleries. */
export function HeroEye({ placement = "page", className, priority }: Props) {
  const eye = assets.brand.heroEye;

  return (
    <div
      className={cn(
        "pointer-events-none absolute select-none",
        placements[placement],
        className,
      )}
      aria-hidden
    >
      <Image
        src={eye.src}
        alt=""
        width={eye.width}
        height={eye.height}
        priority={priority}
        quality={92}
        className="h-auto w-full drop-shadow-[0_0_36px_rgba(255,255,255,0.18)]"
        sizes={
          placement === "product"
            ? "(max-width:1024px) 90vw, 40vw"
            : "(max-width:768px) 80vw, 42vw"
        }
      />
    </div>
  );
}
