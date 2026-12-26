"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { legalTabs, type LegalDoc, type LegalSection } from "@/data/legal";
import { cn } from "@/lib/cn";

type LegalDocData = {
  title: string;
  updated: string;
  intro?: string;
  sections: LegalSection[];
};

export function LegalClient({
  initial,
  docs,
}: {
  initial: LegalDoc;
  docs: Partial<Record<LegalDoc, LegalDocData>>;
}) {
  const [doc, setDoc] = useState<LegalDoc>(initial);
  const data = docs[doc] ?? docs[initial]!;
  const [active, setActive] = useState(data.sections[0]?.id ?? "");

  useEffect(() => {
    setDoc(initial);
  }, [initial]);

  useEffect(() => {
    setActive(data.sections[0]?.id ?? "");
  }, [doc, data.sections]);

  return (
    <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-20">
      <div className="mt-8 flex flex-wrap gap-6 border-b border-line">
        {legalTabs.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            onClick={(e) => {
              if (docs[tab.id]) {
                e.preventDefault();
                setDoc(tab.id);
                window.history.replaceState(null, "", tab.href);
              }
            }}
            aria-current={doc === tab.id ? "page" : undefined}
            className={cn(
              "nfr-label border-b-2 border-transparent pb-3 text-fg-3 hover:text-fg-1",
              doc === tab.id && "border-fg-1 text-fg-1",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-14">
        <nav aria-label="On this page" className="space-y-1 lg:sticky lg:top-28 lg:self-start">
          {data.sections.map((section, i) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              onClick={() => setActive(section.id)}
              className={cn(
                "block nfr-label px-2 py-2 leading-relaxed text-fg-3 hover:text-fg-1",
                active === section.id && "text-fg-1",
              )}
            >
              <span className="tabular-nums text-fg-3">{String(i + 1).padStart(2, "0")}</span>{" "}
              {section.title}
            </a>
          ))}
        </nav>

        <article className="max-w-[720px]">
          <p className="nfr-label text-fg-3">{`Last updated · ${data.updated}`}</p>
          {data.intro ? (
            <p className="mt-5 text-[17px] leading-[1.7] text-fg-1">{data.intro}</p>
          ) : null}
          <div className="mt-10 space-y-12">
            {data.sections.map((section, i) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-28 border-t border-line pt-8"
              >
                <h2 className="font-display text-[26px] leading-tight text-glow md:text-[32px]">
                  <span className="me-3 align-middle text-[0.7em] tabular-nums text-fg-3">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {section.title}
                </h2>
                <div className="mt-5 space-y-4 text-[16px] leading-[1.8] text-fg-2">
                  {section.body.map((p, j) =>
                    p.startsWith("• ") ? (
                      <p key={j} className="flex gap-3 ps-1">
                        <span aria-hidden className="text-fg-3">
                          —
                        </span>
                        <span>{p.slice(2)}</span>
                      </p>
                    ) : (
                      <p key={j}>{p}</p>
                    ),
                  )}
                </div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
