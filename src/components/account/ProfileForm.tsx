"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";

type Prefs = {
  drops: boolean;
  restockSms: boolean;
  journal: boolean;
};

export function ProfileForm({
  firstName,
  lastName,
  email,
  phone,
}: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}) {
  const [first, setFirst] = useState(firstName);
  const [last, setLast] = useState(lastName);
  const [mail, setMail] = useState(email);
  const [mobile, setMobile] = useState(phone);
  const [birthday, setBirthday] = useState("");
  const [prefs, setPrefs] = useState<Prefs>({
    drops: true,
    restockSms: false,
    journal: true,
  });
  const [saved, setSaved] = useState(false);

  function toggle(key: keyof Prefs) {
    setPrefs((p) => ({ ...p, [key]: !p[key] }));
  }

  function save(e: FormEvent) {
    e.preventDefault();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  }

  return (
    <form onSubmit={save} className="max-w-xl space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="First name" htmlFor="first">
          <Input id="first" value={first} onChange={(e) => setFirst(e.target.value)} />
        </Field>
        <Field label="Last name" htmlFor="last">
          <Input id="last" value={last} onChange={(e) => setLast(e.target.value)} />
        </Field>
      </div>

      <Field label="Email" htmlFor="email">
        <div className="relative">
          <Input
            id="email"
            type="email"
            value={mail}
            onChange={(e) => setMail(e.target.value)}
            className="pr-28"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
            <Badge tone="solid">Verified</Badge>
          </span>
        </div>
      </Field>

      <Field label="Mobile" htmlFor="mobile">
        <Input
          id="mobile"
          type="tel"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
        />
      </Field>

      <Field label="Birthday (optional)" htmlFor="birthday">
        <Input
          id="birthday"
          type="date"
          value={birthday}
          onChange={(e) => setBirthday(e.target.value)}
        />
      </Field>

      <div className="pt-2">
        <p className="nfr-label text-fg-2">Communication</p>
        <ul className="mt-4 space-y-4">
          {(
            [
              ["drops", "Drop alerts and early access"],
              ["restockSms", "Restock alerts by SMS"],
              ["journal", "Journal newsletter"],
            ] as const
          ).map(([key, label]) => (
            <li key={key} className="flex items-center justify-between gap-4">
              <span className="text-sm text-fg-1">{label}</span>
              <button
                type="button"
                role="switch"
                aria-checked={prefs[key]}
                onClick={() => toggle(key)}
                className={cn(
                  "relative h-7 w-12 rounded-full border transition-colors",
                  prefs[key] ? "border-fg-1 bg-fg-1" : "border-line-strong bg-ink-900",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 size-5 rounded-full transition-all",
                    prefs[key]
                      ? "left-[22px] bg-ink-1000"
                      : "left-0.5 bg-fg-3",
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-4">
        <Button type="submit" className="w-full sm:w-auto">
          {saved ? "Saved" : "Save changes"}
        </Button>
        <button
          type="button"
          className="mt-4 block nfr-label text-fg-3 underline underline-offset-4 hover:text-fg-1"
        >
          Delete account
        </button>
      </div>
    </form>
  );
}
