"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

export function SearchQueryBar({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  return (
    <form
      className="flex items-center gap-3 border-b border-line pb-4"
      onSubmit={(e) => {
        e.preventDefault();
        const q = query.trim();
        router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
      }}
    >
      <Icon name="search" className="shrink-0 text-fg-1" />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search NFR"
        className="w-full bg-transparent font-display text-[28px] leading-none text-fg-1 outline-none placeholder:text-fg-disabled md:text-[40px]"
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
    </form>
  );
}
