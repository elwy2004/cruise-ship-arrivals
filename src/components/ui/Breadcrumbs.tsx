"use client";

import Link from "@/components/ui/Link";
import { useDictionary } from "@/i18n/LocaleProvider";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items, tone = "dark" }: { items: { name: string; href?: string }[]; tone?: "dark" | "light" }) {
  const t = useDictionary();
  const base = tone === "light" ? "text-ivory/80" : "text-slate";
  return (
    <nav aria-label={t.common.breadcrumb}>
      <ol className={`flex flex-wrap items-center gap-1 text-[0.9rem] ${base}`}>
        {items.map((item, i) => (
          <li key={item.name} className="flex items-center gap-1">
            {item.href ? (
              <Link href={item.href} className={`underline-offset-4 hover:underline ${tone === "light" ? "hover:text-ivory" : "hover:text-navy"}`}>
                {item.name}
              </Link>
            ) : (
              <span aria-current="page" className={tone === "light" ? "text-ivory" : "text-navy"}>
                {item.name}
              </span>
            )}
            {i < items.length - 1 && <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />}
          </li>
        ))}
      </ol>
    </nav>
  );
}
