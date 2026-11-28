"use client";

import { site } from "@/content/site";
import { useDictionary } from "@/i18n/LocaleProvider";

/** Shown on every non-production deployment so sample content is never mistaken for live inventory. */
export function PreviewNotice() {
  const t = useDictionary();
  if (site.isProduction) return null;
  return (
    <div className="bg-navy-deep text-center text-[0.85rem] text-ivory/85">
      <p className="container-page py-2">
        <span className="font-semibold text-champagne">{t.preview.label}</span> {t.preview.text}
      </p>
    </div>
  );
}
