"use client";

import Link from "@/components/ui/Link";
import { useDictionary } from "@/i18n/LocaleProvider";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useDictionary();
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-start justify-center py-24">
      <p className="eyebrow">{t.error.eyebrow}</p>
      <h1 className="mt-4 text-[3rem]">{t.error.title}</h1>
      <p className="mt-4 max-w-lg text-lg text-slate">{t.error.text}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={reset} className="btn btn-primary">{t.error.retry}</button>
        <Link href="/" className="btn btn-outline">{t.error.home}</Link>
      </div>
    </div>
  );
}
