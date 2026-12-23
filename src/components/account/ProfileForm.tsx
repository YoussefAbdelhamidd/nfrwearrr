"use client";

import { useActionState, useState } from "react";
import { deleteAccount, updateProfile } from "@/app/actions/account";
import { emptyAuthState } from "@/lib/auth";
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
  emailVerified = false,
  phone,
  birthday = "",
  preferences,
}: {
  firstName: string;
  lastName: string;
  email: string;
  emailVerified?: boolean;
  phone: string;
  birthday?: string;
  preferences?: Prefs;
}) {
  const [state, action, pending] = useActionState(updateProfile, emptyAuthState);
  const [first, setFirst] = useState(firstName);
  const [last, setLast] = useState(lastName);
  const [mail, setMail] = useState(email);
  const [mobile, setMobile] = useState(phone);
  const [bday, setBday] = useState(birthday);
  const [prefs, setPrefs] = useState<Prefs>(
    preferences ?? { drops: true, restockSms: false, journal: true },
  );
  const [deleteMessage, setDeleteMessage] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  function toggle(key: keyof Prefs) {
    setPrefs((p) => ({ ...p, [key]: !p[key] }));
  }

  return (
    <form action={action} className="w-full min-w-0 max-w-xl space-y-5">
      <input type="hidden" name="name" value={`${first} ${last}`.trim()} />
      <input type="hidden" name="preferences" value={JSON.stringify({
        drops: prefs.drops,
        restock_sms: prefs.restockSms,
        journal: prefs.journal,
      })} />
      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        <Field label="First name" htmlFor="first" error={state.fieldErrors.name} className="min-w-0">
          <Input id="first" value={first} onChange={(e) => setFirst(e.target.value)} required />
        </Field>
        <Field label="Last name" htmlFor="last" className="min-w-0">
          <Input id="last" value={last} onChange={(e) => setLast(e.target.value)} />
        </Field>
      </div>

      <Field label="Email" htmlFor="email" error={state.fieldErrors.email}>
        <div className="relative">
          <Input
            id="email"
            name="email"
            type="email"
            value={mail}
            onChange={(e) => setMail(e.target.value)}
            placeholder="Add your email"
            className={cn("min-w-0", emailVerified && "pe-24")}
          />
          {mail && emailVerified ? (
            <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2">
              <Badge tone="solid">Verified</Badge>
            </span>
          ) : null}
        </div>
      </Field>

      <Field label="Mobile" htmlFor="mobile" error={state.fieldErrors.phone}>
        <Input
          id="mobile"
          name="phone"
          type="tel"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          placeholder="Add your mobile number"
        />
      </Field>

      <Field label="Birthday (optional)" htmlFor="birthday" error={state.fieldErrors.birthday}>
        <Input
          id="birthday"
          name="birthday"
          type="date"
          value={bday}
          onChange={(e) => setBday(e.target.value)}
          className="block min-w-0 appearance-none"
        />
      </Field>

      <div className="pt-2">
        <p className="nfr-label text-fg-2">
          Communication<span className="hidden sm:inline"> (optional)</span>
        </p>
        <ul className="mt-2 sm:mt-4">
          {(
            [
              ["drops", "Drop alerts and early access"],
              ["restockSms", "Restock alerts by SMS"],
              ["journal", "Journal newsletter"],
            ] as const
          ).map(([key, label]) => (
            <li key={key} className="flex min-h-12 items-center justify-between gap-4">
              <span className="text-sm text-fg-1">{label}</span>
              <button
                type="button"
                role="switch"
                aria-checked={prefs[key]}
                onClick={() => toggle(key)}
                className={cn(
                  "relative h-7 w-12 shrink-0 rounded-full border transition-colors after:absolute after:-inset-y-2 after:inset-x-0 after:content-['']",
                  prefs[key] ? "border-fg-1 bg-fg-1" : "border-line-strong bg-ink-900",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 size-5 rounded-full transition-all",
                    prefs[key] ? "start-[22px] bg-ink-1000" : "start-0.5 bg-fg-3",
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {state.message ? <p className="nfr-label text-fg-1">{state.message}</p> : null}

      <div className="pt-2 md:pt-4">
        <Button type="submit" className="w-full sm:w-auto" loading={pending} disabled={pending}>
          {pending ? "Saving…" : state.ok ? "Saved" : "Save changes"}
        </Button>
        <button
          type="button"
          className="nfr-label mt-2 flex w-fit min-h-11 items-center text-fg-3 underline underline-offset-4 hover:text-fg-1 disabled:opacity-50"
          disabled={deleting}
          onClick={() => {
            if (!window.confirm("Delete your account permanently? This cannot be undone.")) {
              return;
            }
            setDeleting(true);
            setDeleteMessage(null);
            void deleteAccount()
              .then((result) => {
                setDeleting(false);
                if (!result.ok) setDeleteMessage(result.message);
              })
              .catch(() => {
                // Server action redirect throws; navigation continues.
                setDeleting(false);
              });
          }}
        >
          {deleting ? "Deleting…" : "Delete account (optional)"}
        </button>
        {deleteMessage ? <p className="mt-2 text-sm text-fg-1">{deleteMessage}</p> : null}
      </div>
    </form>
  );
}
