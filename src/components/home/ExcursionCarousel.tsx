"use client";

import Link from "@/components/ui/Link";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Clock, MapPin } from "lucide-react";
import type { Excursion, PortSlug } from "@/cms/types";
import { useSite } from "@/components/site/SiteProvider";
import { durationLabel } from "@/lib/format";
import { useDictionary, useLocale } from "@/i18n/LocaleProvider";
import { Photo } from "@/components/ui/Photo";

/**
 * Port tabs over a swipeable row of tall photo cards. Arrow buttons scroll the
 * row by one card; on touch screens it simply swipes.
 */
export function ExcursionCarousel({ excursions }: { excursions: Excursion[] }) {
  const locale = useLocale();
  const t = useDictionary();
  const { ports } = useSite();
  const [port, setPort] = useState<PortSlug | "all">("all");
  const rowRef = useRef<HTMLUListElement>(null);
  const list = port === "all" ? excursions : excursions.filter((e) => e.port === port);

  function scroll(direction: 1 | -1) {
    const row = rowRef.current;
    if (!row) return;
    const card = row.querySelector("li");
    row.scrollBy({ left: direction * ((card?.clientWidth ?? 320) + 20), behavior: "smooth" });
  }

  function choose(next: PortSlug | "all") {
    setPort(next);
    rowRef.current?.scrollTo({ left: 0 });
  }

  const tabs: { value: PortSlug | "all"; label: string }[] = [
    { value: "all", label: t.listing.allPorts },
    ...ports.map((p) => ({ value: p.slug, label: p.name })),
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div role="tablist" aria-label={t.listing.port} className="snap-row max-w-full auto-cols-max gap-x-6 border-b border-sand">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={port === tab.value}
              onClick={() => choose(tab.value)}
              className={`-mb-px min-h-11 border-b-2 pb-2 text-[1rem] font-semibold transition-colors ${
                port === tab.value ? "border-signal text-navy" : "border-transparent text-slate hover:text-navy"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="hidden gap-2 md:flex">
          <button type="button" onClick={() => scroll(-1)} aria-label={t.home.previous} className="inline-flex h-11 w-11 items-center justify-center border border-navy/25 text-navy hover:bg-navy hover:text-white">
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label={t.home.next} className="inline-flex h-11 w-11 items-center justify-center border border-navy/25 text-navy hover:bg-navy hover:text-white">
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <ul ref={rowRef} className="snap-row mt-8 auto-cols-[82%] sm:auto-cols-[46%] lg:auto-cols-[calc((100%-2.5rem)/3)]">
        {list.map((e) => {
          const p = ports.find((x) => x.slug === e.port)!;
          return (
            <li key={e.slug}>
              <article className="group relative flex aspect-[3/4] flex-col justify-end overflow-hidden bg-navy">
                <Photo photo={e.heroPhoto} sizes="(min-width: 1024px) 400px, (min-width: 640px) 46vw, 82vw" className="photo-zoom" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/45 to-navy-deep/5" />
                <div className="relative p-6">
                  <h3 className="text-[1.75rem] leading-[1.08] text-white">
                    <Link href={`/shore-excursions/${e.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                      {e.title}
                    </Link>
                  </h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="pill">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {p.name}
                    </span>
                    <span className="pill">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {durationLabel(e.duration, locale)}
                    </span>
                  </div>
                  <p className="mt-4 line-clamp-2 text-[0.95rem] text-ivory/85">{e.hook}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[0.85rem] font-bold uppercase tracking-[0.08em] text-champagne" aria-hidden="true">
                    {t.cta.viewExcursion} <ChevronRight className="h-4 w-4" />
                  </span>
                </div>
                <span className="pointer-events-none absolute inset-0 ring-teal ring-offset-2 group-has-[a:focus-visible]:ring-[3px]" aria-hidden="true" />
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
