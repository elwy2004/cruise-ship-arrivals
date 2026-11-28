"use client";

import Link from "@/components/ui/Link";
import { useDictionary } from "@/i18n/LocaleProvider";

export default function NotFound() {
  const t = useDictionary();
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-start justify-center py-24">
      <p className="eyebrow">{t.notFound.eyebrow}</p>
      <h1 className="mt-4 text-[3rem]">{t.notFound.title}</h1>
      <p className="mt-4 max-w-lg text-lg text-slate">{t.notFound.text}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/shore-excursions" className="btn btn-primary">{t.notFound.browse}</Link>
        <Link href="/enquire" className="btn btn-outline">{t.cta.primary}</Link>
      </div>
    </div>
  );
}
