"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, TextArea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";

type Status = "idle" | "pending" | "success" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sentTo, setSentTo] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const nextErrors: Record<string, string> = {};

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const order = String(data.get("order") ?? "").trim();
    const topic = String(data.get("topic") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!name) nextErrors.name = "Name is required";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email address";
    }
    if (!topic) nextErrors.topic = "Select a topic";
    if (message.length < 10) nextErrors.message = "Message is too short";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setStatus("pending");
    try {
      const { sendContact } = await import("@/app/actions/contact");
      const result = await sendContact({
        name,
        email,
        message: order ? `[${topic}] [Order ${order}] ${message}` : `[${topic}] ${message}`,
        subject: topic,
        inquiry: topic,
      });
      if (!result.ok) {
        setErrors(result.fieldErrors);
        setStatus("error");
        return;
      }
      setSentTo(email);
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Field label="Name" htmlFor="name" error={errors.name}>
        <Input id="name" name="name" autoComplete="name" invalid={Boolean(errors.name)} />
      </Field>

      <Field label="Email" htmlFor="email" error={errors.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          invalid={Boolean(errors.email)}
        />
      </Field>

      <Field label="Order number (optional)" htmlFor="order">
        <Input id="order" name="order" placeholder="NFR-10482" />
      </Field>

      <Field label="Topic" htmlFor="topic" error={errors.topic}>
        <select
          id="topic"
          name="topic"
          defaultValue=""
          className={cn(
            "min-h-12 w-full border bg-ink-1000 px-4 text-[14px] text-fg-1 focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
            errors.topic ? "border-2 border-fg-1" : "border-line-strong",
          )}
        >
          <option value="" disabled>
            Select…
          </option>
          <option value="general">General</option>
          <option value="order">Order support</option>
          <option value="returns">Returns</option>
          <option value="collab">Collaboration</option>
          <option value="press">Press</option>
        </select>
      </Field>

      <Field label="Message" htmlFor="message" error={errors.message}>
        <TextArea id="message" name="message" rows={5} invalid={Boolean(errors.message)} />
      </Field>

      <Button type="submit" className="w-full" loading={status === "pending"}>
        Send message
      </Button>

      {status === "success" ? (
        <div
          className="flex items-start gap-3 border border-fg-1 p-4 shadow-[var(--glow-outline)]"
          role="status"
        >
          <Icon name="check" size={16} className="mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="nfr-label text-fg-1">Message sent</p>
            <p className="mt-1 text-sm text-fg-2">
              We&apos;ll reply to {sentTo || "your email"} within 24h.
            </p>
          </div>
          <button
            type="button"
            className="text-fg-3 hover:text-fg-1"
            aria-label="Dismiss"
            onClick={() => setStatus("idle")}
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      ) : null}

      {status === "error" ? (
        <p className="inline-flex items-center gap-2 text-sm text-fg-1" role="alert">
          <Badge tone="solid">Error</Badge>
          Something went wrong. Please try again.
        </p>
      ) : null}
    </form>
  );
}
