"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export function NewsletterForm({ className }: { className?: string }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "done">("idle");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address");
      return;
    }
    setError(null);
    setStatus("done");
    setEmail("");
  }

  if (status === "done") {
    return (
      <div className={cn("w-full", className)}>
        <p className="font-display text-[28px] leading-none text-glow">You&apos;re in.</p>
        <p className="mt-3 text-sm text-fg-2">
          Check your inbox — your 10% code is waiting.
        </p>
        <p className="mt-5 inline-flex items-center gap-2 nfr-label text-fg-1">
          <Icon name="check" size={14} />
          Subscribed
        </p>
      </div>
    );
  }

  return (
    <form className={cn("w-full", className)} onSubmit={onSubmit} noValidate>
      <div className="flex gap-0">
        <Input
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-h-12 flex-1 border-r-0"
          aria-label="Email address"
          invalid={Boolean(error)}
        />
        <Button type="submit" variant="primary" className="min-h-12 shrink-0 px-5">
          Join
        </Button>
      </div>
      {error ? (
        <p className="mt-3 inline-flex items-center gap-2 text-sm text-fg-1" role="alert">
          <Badge tone="solid">Error</Badge>
          {error}
        </p>
      ) : null}
    </form>
  );
}
