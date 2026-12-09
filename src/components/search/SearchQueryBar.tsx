"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

export function SearchQueryBar({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  return (
    <form
      className="relative flex items-center gap-3 pb-4"
      onSubmit={(e) => {
        e.preventDefault();
        const q = query.trim();
        router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
      }}
    >
      <Icon name="search" size={22} className="shrink-0 text-fg-1" />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search NFR"
        className="w-full min-w-0 bg-transparent font-display text-[28px] leading-none text-fg-1 text-glow outline-none placeholder:text-fg-disabled md:text-[44px]"
        aria-label="Search"
      />
      {query ? (
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center text-fg-1 focus-ring"
          aria-label="Clear"
          onClick={() => {
            setQuery("");
            router.push("/search");
          }}
        >
          <Icon name="close" />
        </button>
      ) : null}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-white/30 via-white/90 to-white/30 shadow-[0_0_14px_rgba(255,255,255,0.55)]"
      />
    </form>
  );
}
