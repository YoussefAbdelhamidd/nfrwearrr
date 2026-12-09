"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { legalDocs, legalTabs, type LegalDoc } from "@/data/legal";
import { cn } from "@/lib/cn";

export function LegalClient({ initial }: { initial: LegalDoc }) {
  const [doc, setDoc] = useState<LegalDoc>(initial);
  const data = legalDocs[doc];
  const [active, setActive] = useState(data.sections[0]?.id ?? "");

  useEffect(() => {
    setDoc(initial);
  }, [initial]);

  useEffect(() => {
    setActive(legalDocs[doc].sections[0]?.id ?? "");
  }, [doc]);

  return (
    <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-20">
      <div className="mt-8 flex flex-wrap gap-6 border-b border-line">
        {legalTabs.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            onClick={(e) => {
              if (tab.id === "cookies") {
                e.preventDefault();
                setDoc("cookies");
                return;
              }
              if (tab.id === "privacy" || tab.id === "terms") {
                // Let navigation update URL for privacy/terms routes
              }
            }}
            className={cn(
              "nfr-label border-b-2 border-transparent pb-3 text-fg-3 hover:text-fg-1",
              doc === tab.id && "border-fg-1 text-fg-1",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
        <nav aria-label="On this page" className="space-y-1">
          {data.sections.map((section, i) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              onClick={() => setActive(section.id)}
              className={cn(
                "block nfr-label px-2 py-2 text-fg-3 hover:text-fg-1",
                active === section.id && "text-fg-1",
              )}
            >
              {i + 1}. {section.title}
            </a>
          ))}
        </nav>

        <div className="max-w-[680px]">
          <p className="nfr-label text-fg-3">Last updated · {data.updated}</p>
          <div className="mt-8 space-y-12">
            {data.sections.map((section, i) => (
              <section key={section.id} id={section.id} className="scroll-mt-28">
                <h2 className="font-display text-[28px] leading-none text-glow md:text-[32px]">
                  {i + 1}. {section.title}
                </h2>
                <div className="mt-5 space-y-4 text-[16px] leading-[1.7] text-fg-2">
                  {section.body.map((p) => (
                    <p key={p.slice(0, 24)}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
