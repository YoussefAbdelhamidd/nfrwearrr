"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type Item = {
  id: string;
  title: string;
  content: React.ReactNode;
};

export function Accordion({ items, className }: { items: Item[]; className?: string }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className={cn("divide-y divide-border border-y border-border", className)}>
      {items.map((item) => {
        const open = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              className="flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left text-[12px] uppercase tracking-[0.14em] text-gold"
              aria-expanded={open}
              onClick={() => setOpenId(open ? null : item.id)}
            >
              {item.title}
              <Icon name={open ? "minus" : "plus"} size={16} />
            </button>
            {open ? (
              <div className="pb-4 text-sm leading-relaxed text-muted">{item.content}</div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
