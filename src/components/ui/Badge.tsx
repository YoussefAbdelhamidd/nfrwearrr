import { cn } from "@/lib/cn";

type Tone = "solid" | "outline" | "dashed" | "muted" | "alert";

const tones: Record<Tone, string> = {
  solid: "border-transparent bg-white text-black",
  outline: "border-fg-1/70 bg-transparent text-fg-1",
  dashed: "border-dashed border-fg-2 bg-transparent text-fg-2",
  muted: "border-line-strong bg-ink-900 text-fg-3 line-through",
  alert: "border-2 border-fg-1 bg-transparent text-fg-1",
};

type Props = {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
};

export function Badge({ children, tone = "solid", className }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center border px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.22em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
