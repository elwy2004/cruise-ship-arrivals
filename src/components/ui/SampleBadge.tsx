"use client";

import type { Excursion } from "@/cms/types";
import { useDictionary } from "@/i18n/LocaleProvider";

/** Labels unconfirmed inventory so it is never presented as an operational product. */
export function SampleBadge({ excursion, tone = "light" }: { excursion: Pick<Excursion, "status">; tone?: "light" | "dark" }) {
  const t = useDictionary();
  if (excursion.status !== "sample") return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-1 text-[0.72rem] font-semibold uppercase tracking-[0.12em] ${
        tone === "dark" ? "bg-ivory/95 text-navy" : "border border-sand bg-ivory text-slate"
      }`}
      title={t.sample.title}
    >
      {t.sample.label}
    </span>
  );
}
