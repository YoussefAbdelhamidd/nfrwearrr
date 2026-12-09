"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type Status = "idle" | "pending" | "success" | "error";

export function ContactForm({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const nextErrors: Record<string, string> = {};

    const firstName = String(data.get("firstName") ?? "").trim();
    const lastName = String(data.get("lastName") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const inquiry = String(data.get("inquiry") ?? "").trim();
    const name = String(data.get("name") ?? "").trim();
    const subject = String(data.get("subject") ?? "").trim();

    if (compact) {
      if (!name) nextErrors.name = "Name is required";
      if (!subject) nextErrors.subject = "Subject is required";
    } else {
      if (!firstName) nextErrors.firstName = "First name is required";
      if (!lastName) nextErrors.lastName = "Last name is required";
      if (!inquiry) nextErrors.inquiry = "Select an inquiry type";
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email";
    }
    if (message.length < 10) nextErrors.message = "Message is too short";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setStatus("pending");
    try {
      const { sendContact } = await import("@/app/actions/contact");
      const result = await sendContact({
        name: compact ? name : `${firstName} ${lastName}`.trim(),
        email,
        message: compact ? `[${subject}] ${message}` : `[${inquiry}] ${message}`,
        subject: compact ? subject : inquiry,
        inquiry: compact ? subject : inquiry,
      });
      if (!result.ok) {
        setErrors(result.fieldErrors);
        setStatus("error");
        return;
      }
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {compact ? (
        <>
          <Field
            label="Name"
            name="name"
            error={errors.name}
            required
          />
          <Field
            label="Email"
            name="email"
            type="email"
            error={errors.email}
            required
          />
          <Field
            label="Subject"
            name="subject"
            error={errors.subject}
            required
          />
        </>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="First name"
              name="firstName"
              error={errors.firstName}
              required
            />
            <Field
              label="Last name"
              name="lastName"
              error={errors.lastName}
              required
            />
          </div>
          <Field
            label="Email"
            name="email"
            type="email"
            error={errors.email}
            required
          />
          <div>
            <label className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-gold">
              Inquiry type <span className="text-error">*</span>
            </label>
            <select
              name="inquiry"
              className={cn(
                "min-h-12 w-full border bg-surface px-3 outline-none focus:border-gold",
                errors.inquiry ? "border-error" : "border-border",
              )}
              defaultValue=""
            >
              <option value="" disabled>
                Select…
              </option>
              <option value="general">General</option>
              <option value="order">Order support</option>
              <option value="collab">Collaboration</option>
              <option value="press">Press</option>
            </select>
            {errors.inquiry ? (
              <p className="mt-1 text-xs text-error">{errors.inquiry}</p>
            ) : null}
          </div>
        </>
      )}

      <div>
        <label className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-gold">
          Your message <span className="text-error">*</span>
        </label>
        <textarea
          name="message"
          rows={5}
          className={cn(
            "min-h-[140px] w-full resize-y border bg-surface px-3 py-3 outline-none focus:border-gold",
            errors.message ? "border-error" : "border-border",
          )}
        />
        {errors.message ? (
          <p className="mt-1 text-xs text-error">{errors.message}</p>
        ) : null}
      </div>

      <Button
        type="submit"
        variant="filled"
        className="w-full"
        disabled={status === "pending"}
      >
        {status === "pending" ? "SENDING…" : "SEND MESSAGE"}
        <Icon name="arrow-right" size={16} />
      </Button>

      {status === "success" ? (
        <p className="text-sm text-success" role="status">
          Message received. The NFR studio will follow up by email.
        </p>
      ) : null}
      {status === "error" ? (
        <p className="text-sm text-error" role="alert">
          Something went wrong. Please try again.
        </p>
      ) : null}
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  error,
  required,
}: {
  label: string;
  name: string;
  type?: string;
  error?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-gold">
        {label} {required ? <span className="text-error">*</span> : null}
      </label>
      <input
        name={name}
        type={type}
        className={cn(
          "min-h-12 w-full border bg-surface px-3 outline-none focus:border-gold",
          error ? "border-error" : "border-border",
        )}
        aria-invalid={Boolean(error)}
      />
      {error ? <p className="mt-1 text-xs text-error">{error}</p> : null}
    </div>
  );
}
