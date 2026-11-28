"use client";

import Link from "@/components/ui/Link";
import { Clock, MapPin } from "lucide-react";
import type { Excursion } from "@/cms/types";
import { useSite } from "@/components/site/SiteProvider";
import { experienceLabel } from "@/content/taxonomy";
import { durationLabel } from "@/lib/format";
import { Photo } from "@/components/ui/Photo";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { useDictionary, useLocale } from "@/i18n/LocaleProvider";

export function ExcursionCard({
  excursion,
  headingLevel = "h3",
  extra,
}: {
  excursion: Excursion;
  headingLevel?: "h2" | "h3";
  extra?: React.ReactNode;
}) {
  const locale = useLocale();
  const t = useDictionary();
  const port = useSite().ports.find((p) => p.slug === excursion.port);
  if (!port) return null;
  const H = headingLevel;
  const href = `/shore-excursions/${excursion.slug}`;
  return (
    <article className="group relative flex h-full flex-col bg-white shadow-soft transition-shadow duration-300 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-navy">
        <Photo photo={excursion.heroPhoto} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="photo-zoom" />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between p-3">
          <SampleBadge excursion={excursion} tone="dark" />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="flex items-center gap-1.5 text-[0.9rem] font-semibold text-teal-deep">
          <MapPin className="h-4 w-4" aria-hidden="true" />
          {t.card.from(port)}
        </p>
        <H className="mt-2 text-[1.7rem] leading-tight">
          <Link href={href} className="after:absolute after:inset-0 hover:text-teal-deep focus-visible:outline-none">
            {excursion.title}
          </Link>
        </H>
        <p className="mt-3 text-charcoal/85">{excursion.hook}</p>
        {extra && <div className="mt-4">{extra}</div>}
        <dl className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-sand pt-4 text-[0.92rem] text-slate">
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">{t.card.duration}</dt>
            <Clock className="h-4 w-4" aria-hidden="true" />
            <dd>{durationLabel(excursion.duration, locale)}</dd>
          </div>
          <div>
            <dt className="sr-only">{t.card.experience}</dt>
            <dd>{excursion.types.slice(0, 2).map((type) => experienceLabel(type, locale)).join(" · ")}</dd>
          </div>
        </dl>
        <div className="mt-auto flex items-center justify-between gap-4 pt-6">
          <span className="link-arrow" aria-hidden="true">
            {t.cta.viewExcursion} <span>→</span>
          </span>
          {excursion.price ? (
            <span className="text-[0.9rem] font-semibold text-slate">
              {t.common.fromPrice(excursion.price.currency, excursion.price.from)}
            </span>
          ) : (
            <Link
              href={`/enquire?excursion=${excursion.slug}`}
              className="relative z-10 inline-flex min-h-11 items-center text-[0.92rem] font-semibold text-navy underline decoration-sand underline-offset-4 hover:decoration-navy"
            >
              {t.cta.requestQuote}
              <span className="sr-only">{t.card.forExcursion(excursion.title)}</span>
            </Link>
          )}
        </div>
      </div>
      {/* Focus ring for the stretched link covers the whole card. */}
      <span className="pointer-events-none absolute inset-0 ring-teal ring-offset-2 group-has-[a:focus-visible]:ring-[3px]" aria-hidden="true" />
    </article>
  );
}
