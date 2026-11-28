"use client";

import Link from "@/components/ui/Link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { useSite } from "@/components/site/SiteProvider";
import { durationBandLabel, durationBands, getExperienceTypes } from "@/content/taxonomy";
import { useDictionary, useLocale } from "@/i18n/LocaleProvider";
import {
  activeFilterCount,
  applyFilters,
  emptyFilters,
  filtersToQuery,
  parseFilters,
  sortOptionsFor,
  type Filters,
} from "@/lib/listing";
import { ExcursionCard } from "./ExcursionCard";
import { FeasibilityNote } from "@/components/trip/FeasibilityNote";
import { TripBar } from "@/components/trip/TripBar";
import { TimeAshoreFields } from "@/components/trip/TimeAshoreFields";
import { useTrip } from "@/components/trip/TripContext";

/**
 * Excursion listing with filters. All filter state lives in the URL query
 * (port, type, duration, sort), so filtered views can be shared and survive
 * reloads and the back button.
 */
export function ExcursionListing() {
  const router = useRouter();
  const locale = useLocale();
  const t = useDictionary();
  const { excursions, ports } = useSite();
  const portSlugs = useMemo(() => ports.map((p) => p.slug), [ports]);
  const sortOptions = sortOptionsFor(excursions);
  const experienceTypes = getExperienceTypes(locale);
  const pathname = usePathname();
  const params = useSearchParams();
  const urlFilters = useMemo(() => parseFilters(new URLSearchParams(params.toString()), portSlugs), [params, portSlugs]);
  // Local copy so controls respond instantly; the URL follows.
  const [filters, setFilters] = useState<Filters>(urlFilters);
  useEffect(() => {
    // Back/forward navigation or a shared link changes the URL: follow it.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilters(urlFilters);
  }, [urlFilters]);
  const results = useMemo(() => applyFilters(filters, excursions, portSlugs), [filters, excursions, portSlugs]);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const { trip, ready, updateTrip } = useTrip();
  const countId = useId();

  // Keep the saved trip's port in step with the port filter.
  useEffect(() => {
    if (ready && filters.port && filters.port !== trip.port) updateTrip({ port: filters.port });
  }, [ready, filters.port, trip.port, updateTrip]);

  function update(next: Partial<Filters>) {
    const merged = { ...filters, ...next };
    setFilters(merged);
    router.replace(`${pathname}${filtersToQuery(merged)}`, { scroll: false });
  }

  function clearAll() {
    const cleared = { ...emptyFilters, sort: filters.sort };
    setFilters(cleared);
    router.replace(`${pathname}${filtersToQuery(cleared)}`, { scroll: false });
  }

  const count = activeFilterCount(filters);

  const filterControls = (idPrefix: string) => (
    <div className="space-y-9">
      <fieldset>
        <legend className="eyebrow">{t.listing.port}</legend>
        <div className="mt-3 space-y-1">
          {[{ slug: null, portName: t.listing.allPorts }, ...ports].map((p) => {
            const value = p.slug ?? "";
            const n = p.slug ? excursions.filter((e) => e.port === p.slug).length : excursions.length;
            return (
              <label key={value || "all"} className="flex min-h-11 cursor-pointer items-center gap-3 text-[1rem] text-charcoal hover:text-navy">
                <input
                  type="radio"
                  name={`${idPrefix}-port`}
                  className="h-5 w-5 accent-teal"
                  checked={(filters.port ?? "") === value}
                  onChange={() => update({ port: p.slug })}
                />
                <span className="flex-1">{p.portName}</span>
                <span className="text-[0.85rem] text-slate">{n}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow">{t.listing.experience}</legend>
        <div className="mt-3 space-y-1">
          {experienceTypes.map((t) => (
            <label key={t.slug} className="flex min-h-11 cursor-pointer items-center gap-3 text-[1rem] text-charcoal hover:text-navy">
              <input
                type="checkbox"
                className="h-5 w-5 accent-teal"
                checked={filters.types.includes(t.slug)}
                onChange={(e) =>
                  update({ types: e.target.checked ? [...filters.types, t.slug] : filters.types.filter((x) => x !== t.slug) })
                }
              />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow">{t.listing.duration}</legend>
        <div className="mt-3 space-y-1">
          {[{ slug: null, label: t.listing.anyLength }, ...durationBands.map((b) => ({ slug: b.slug, label: durationBandLabel(b.slug, locale) }))].map((b) => (
            <label key={b.slug ?? "any"} className="flex min-h-11 cursor-pointer items-center gap-3 text-[1rem] text-charcoal hover:text-navy">
              <input
                type="radio"
                name={`${idPrefix}-duration`}
                className="h-5 w-5 accent-teal"
                checked={filters.duration === b.slug}
                onChange={() => update({ duration: b.slug })}
              />
              {b.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <p className="eyebrow">{t.listing.timeAshore}</p>
        <p className="mt-2 text-[0.9rem] text-slate">{t.listing.timeAshoreHint}</p>
        <div className="mt-3">
          <TimeAshoreFields compact />
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[17rem_1fr] lg:gap-14">
      {/* Desktop filters */}
      <aside aria-label={t.listing.filters} className="hidden lg:block">
        <div className="sticky top-28">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-display text-[1.6rem]">{t.listing.refine}</h2>
            {count > 0 && (
              <button type="button" onClick={clearAll} className="min-h-11 text-[0.92rem] font-semibold text-teal-deep underline underline-offset-4">
                {t.listing.clearAll}
              </button>
            )}
          </div>
          {filterControls("d")}
        </div>
      </aside>

      <div>
        <TripBar />

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand pb-5">
          <p id={countId} aria-live="polite" className="text-[1.05rem] text-charcoal">
            <strong className="font-semibold text-navy">{results.length}</strong>{" "}
            {t.listing.count(results.length)}
            {filters.port && t.listing.fromPort(ports.find((p) => p.slug === filters.port)?.portName ?? "")}
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => drawerRef.current?.showModal()}
              className="btn btn-outline min-h-11 px-4 lg:hidden"
              aria-haspopup="dialog"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              {t.listing.filters}{count > 0 && ` (${count})`}
            </button>
            <label className="flex items-center gap-2 text-[0.95rem] text-slate">
              <span className="hidden sm:inline">{t.listing.sortBy}</span>
              <span className="sr-only sm:hidden">{t.listing.sortBy}</span>
              <select
                className="control min-h-11 w-auto py-2"
                value={filters.sort}
                onChange={(e) => update({ sort: e.target.value as Filters["sort"] })}
              >
                {sortOptions.map((o) => (
                  <option key={o} value={o}>{t.sort[o]}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {count > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2" aria-label={t.listing.activeFilters}>
            {filters.port && (
              <Chip label={ports.find((p) => p.slug === filters.port)!.portName} removeLabel={t.listing.removeFilter} onRemove={() => update({ port: null })} />
            )}
            {filters.types.map((type) => (
              <Chip
                key={type}
                label={experienceTypes.find((x) => x.slug === type)!.label}
                removeLabel={t.listing.removeFilter}
                onRemove={() => update({ types: filters.types.filter((x) => x !== type) })}
              />
            ))}
            {filters.duration && (
              <Chip label={durationBandLabel(filters.duration, locale)} removeLabel={t.listing.removeFilter} onRemove={() => update({ duration: null })} />
            )}
            <li>
              <button type="button" onClick={clearAll} className="min-h-10 px-2 text-[0.92rem] font-semibold text-teal-deep underline underline-offset-4">
                {t.listing.clearAll}
              </button>
            </li>
          </ul>
        )}

        {results.length > 0 ? (
          <ul className="mt-8 grid gap-7 md:grid-cols-2 xl:grid-cols-2">
            {results.map((e) => (
              <li key={e.slug}>
                <ExcursionCard excursion={e} headingLevel="h2" extra={<FeasibilityNote excursion={e} variant="chip" />} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-10 border border-sand bg-white p-8 sm:p-10">
            <h2 className="text-[1.9rem]">{t.listing.noneTitle}</h2>
            <p className="mt-3 max-w-xl text-charcoal/85">{t.listing.noneText}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={clearAll} className="btn btn-outline">{t.listing.clearFilters}</button>
              <Link href="/enquire?excursion=tailored" className="btn btn-primary">{t.cta.requestTailored}</Link>
            </div>
          </div>
        )}

        <div className="mt-14 border-t border-sand pt-10">
          <h2 className="text-[1.8rem]">{t.listing.notQuiteTitle}</h2>
          <p className="mt-3 max-w-xl text-charcoal/85">{t.listing.notQuiteText}</p>
          <Link href="/enquire?excursion=tailored" className="link-arrow mt-4">{t.cta.requestTailored} →</Link>
        </div>
      </div>

      {/* Mobile filter drawer */}
      <dialog
        ref={drawerRef}
        aria-label={t.listing.filters}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-sm bg-ivory p-0 text-charcoal backdrop:bg-navy-deep/60 open:flex open:flex-col"
        onClick={(e) => {
          if (e.target === drawerRef.current) drawerRef.current?.close();
        }}
      >
        <div className="flex h-16 items-center justify-between border-b border-sand px-5">
          <h2 className="font-display text-[1.6rem]">{t.listing.filters}</h2>
          <button
            type="button"
            className="inline-flex h-12 w-12 items-center justify-center text-navy"
            aria-label={t.listing.closeFilters}
            onClick={() => drawerRef.current?.close()}
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-6">{filterControls("m")}</div>
        <div className="grid grid-cols-2 gap-3 border-t border-sand p-5">
          <button type="button" onClick={clearAll} className="btn btn-outline" disabled={count === 0}>
            {t.listing.clearAll}
          </button>
          <button type="button" onClick={() => drawerRef.current?.close()} className="btn btn-primary">
            {t.listing.show(results.length)}
          </button>
        </div>
      </dialog>
    </div>
  );
}

function Chip({ label, removeLabel, onRemove }: { label: string; removeLabel: string; onRemove: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onRemove}
        className="inline-flex min-h-10 items-center gap-2 border border-sand bg-white px-3 text-[0.92rem] text-navy hover:border-navy"
      >
        {label}
        <X className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only">{removeLabel}</span>
      </button>
    </li>
  );
}
