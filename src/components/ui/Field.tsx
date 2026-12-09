import { cn } from "@/lib/cn";

type FieldProps = {
  label?: string;
  htmlFor?: string;
  error?: string | null;
  hint?: string;
  className?: string;
  children: React.ReactNode;
};

export function Field({ label, htmlFor, error, hint, className, children }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label ? (
        <label htmlFor={htmlFor} className="nfr-label text-fg-2">
          {label}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="nfr-label text-fg-1" role="alert">
          Error — {error}
        </p>
      ) : hint ? (
        <p className="text-[12px] leading-relaxed text-fg-3">{hint}</p>
      ) : null}
    </div>
  );
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

export function Input({ className, invalid, ...props }: InputProps) {
  return (
    <input
      className={cn(
        "min-h-12 w-full border bg-ink-1000 px-4 text-[14px] text-fg-1 placeholder:text-fg-disabled transition-[box-shadow,border-color] duration-[var(--dur-fast)] ease-[var(--ease)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] disabled:cursor-not-allowed disabled:text-fg-disabled",
        invalid ? "border-2 border-fg-1" : "border-line-strong",
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

type TextAreaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
};

export function TextArea({ className, invalid, ...props }: TextAreaProps) {
  return (
    <textarea
      className={cn(
        "min-h-28 w-full resize-y border bg-ink-1000 px-4 py-3 text-[14px] text-fg-1 placeholder:text-fg-disabled transition-[box-shadow,border-color] duration-[var(--dur-fast)] ease-[var(--ease)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] disabled:cursor-not-allowed disabled:text-fg-disabled",
        invalid ? "border-2 border-fg-1" : "border-line-strong",
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}
