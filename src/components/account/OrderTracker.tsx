import { cn } from "@/lib/cn";
import type { TrackerStep } from "@/data/account";

export function OrderTracker({ steps }: { steps: TrackerStep[] }) {
  return (
    <ol className="grid grid-cols-2 gap-4 sm:grid-cols-5">
      {steps.map((step, i) => (
        <li key={step.id} className="relative flex flex-col gap-2">
          {i < steps.length - 1 ? (
            <span
              className="pointer-events-none absolute left-[11px] top-[5px] hidden h-px w-[calc(100%+1rem)] bg-line-strong sm:block"
              aria-hidden
            />
          ) : null}
          <span
            className={cn(
              "relative z-[1] size-2.5 rounded-full border",
              step.state === "done" && "border-fg-1 bg-fg-1",
              step.state === "current" &&
                "border-fg-1 bg-[linear-gradient(90deg,var(--color-fg-1)_50%,transparent_50%)]",
              step.state === "todo" && "border-fg-3 bg-transparent",
            )}
            aria-hidden
          />
          <div>
            <p className="nfr-label text-fg-1">{step.label}</p>
            <p className="mt-1 text-[12px] text-fg-3">{step.date}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
