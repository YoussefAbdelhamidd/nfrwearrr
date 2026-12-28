import { cn } from "@/lib/cn";
import type { TrackerStep } from "@/data/account";
import { Icon } from "@/components/ui/Icon";

const stepIcon: Record<string, "check" | "layers" | "truck" | "location" | "clock" | "close" | "arrow-left"> = {
  ordered: "check",
  confirmed: "check",
  pending: "clock",
  failed: "close",
  returned: "arrow-left",
  packed: "layers",
  shipped: "truck",
  ofd: "truck",
  delivered: "location",
  cancelled: "close",
};

export function OrderTracker({
  steps,
  orientation = "horizontal",
}: {
  steps: TrackerStep[];
  orientation?: "horizontal" | "vertical";
}) {
  if (orientation === "vertical") {
    return (
      <ol className="relative space-y-0">
        {steps.map((step, i) => {
          const last = i === steps.length - 1;
          const icon = stepIcon[step.id] ?? "clock";
          return (
            <li key={step.id} className="relative flex gap-4 pb-8 last:pb-0">
              {!last ? (
                <span
                  className={cn(
                    "absolute start-[15px] top-8 h-[calc(100%-1.5rem)] w-px",
                    step.state === "done" || step.state === "current"
                      ? "bg-fg-1 shadow-[var(--glow-sm)]"
                      : "bg-line-strong",
                  )}
                  aria-hidden
                />
              ) : null}
              <span
                className={cn(
                  "relative z-[1] flex size-8 shrink-0 items-center justify-center border",
                  step.state === "done" && "border-fg-1 bg-fg-1 text-ink-1000",
                  step.state === "current" &&
                    "border-fg-1 bg-ink-1000 text-fg-1 shadow-[var(--glow-outline)]",
                  step.state === "todo" && "border-line-strong bg-ink-1000 text-fg-3",
                )}
              >
                {step.state === "current" ? (
                  <span
                    className="size-2.5 animate-pulse rounded-full bg-fg-1"
                    aria-hidden
                  />
                ) : (
                  <Icon name={icon} size={14} />
                )}
              </span>
              <div className="min-w-0 pt-1">
                <p
                  className={cn(
                    "nfr-label",
                    step.state === "todo" ? "text-fg-3" : "text-fg-1",
                  )}
                >
                  {step.label}
                </p>
                <p className="mt-1 text-[12px] text-fg-3">
                  {step.state === "current"
                    ? step.date !== "—"
                      ? step.date
                      : ["cancelled", "returned", "failed"].includes(step.id)
                        ? "—"
                        : "In progress"
                    : step.date}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {steps.map((step, i) => (
        <li key={step.id} className="relative flex flex-col gap-2">
          {i < steps.length - 1 ? (
            <span
              className="pointer-events-none absolute start-[11px] top-[5px] hidden h-px w-[calc(100%+1rem)] bg-line-strong sm:block"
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
