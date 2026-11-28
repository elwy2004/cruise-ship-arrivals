"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useSite } from "@/components/site/SiteProvider";
import { localizePath } from "@/i18n/config";
import { useDictionary, useLocale } from "@/i18n/LocaleProvider";
import { todayIso } from "@/lib/enquiry";
import { useTrip } from "@/components/trip/TripContext";

/**
 * Port / date / guests finder. Saves the choices to the visitor's trip so they
 * carry through to excursion pages and the enquiry form, then opens the
 * excursion listing filtered by port. Only the port goes in the URL.
 */
export function ExcursionFinder({ variant = "hero" }: { variant?: "hero" | "inline" }) {
  const router = useRouter();
  const { trip, ready, updateTrip } = useTrip();
  const locale = useLocale();
  const t = useDictionary();
  const { ports } = useSite();
  const id = useId();
  const [port, setPort] = useState("");
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState("2");
  const [minDate, setMinDate] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!ready) return;
    // Prefill from any saved trip once storage has been read.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPort(trip.port);
    setDate(trip.date);
    if (trip.guests) setGuests(trip.guests);
    setMinDate(todayIso());
    // Only on first load: later edits are local until submitted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    updateTrip({ port: (port as typeof trip.port) || "", date, guests });
    router.push(localizePath(locale, port ? `/shore-excursions?port=${port}` : "/shore-excursions"));
  }

  const label = "block text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-ivory/75 mb-1.5";

  return (
    <form
      onSubmit={submit}
      aria-label={t.finder.label}
      className={`on-dark border-t-4 border-signal bg-navy-deep p-5 text-ivory shadow-lift sm:p-7 ${variant === "hero" ? "" : ""}`}
    >
      <p className="mb-5 font-display text-[1.35rem] font-bold text-white">{t.home.searchTitle}</p>
      <div className="grid gap-4 md:grid-cols-[1.3fr_1fr_0.8fr_auto] md:items-end md:gap-5">
      <div>
        <label htmlFor={`${id}-port`} className={label}>
          {t.finder.port}
        </label>
        <select id={`${id}-port`} className="control" value={port} onChange={(e) => setPort(e.target.value)}>
          <option value="">{t.finder.allPorts}</option>
          {ports.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.portName}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-date`} className={label}>
          {t.finder.date}
        </label>
        <input
          id={`${id}-date`}
          type="date"
          className="control"
          value={date}
          min={minDate}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor={`${id}-guests`} className={label}>
          {t.finder.guests}
        </label>
        <select id={`${id}-guests`} className="control" value={guests} onChange={(e) => setGuests(e.target.value)}>
          {Array.from({ length: 12 }, (_, i) => String(i + 1)).map((n) => (
            <option key={n} value={n}>
              {t.common.guests(n)}
            </option>
          ))}
          <option value="13">{t.finder.thirteenPlus}</option>
        </select>
      </div>
      <button type="submit" className="btn btn-primary w-full md:w-auto">
        {t.cta.exploreExcursions}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
      </div>
    </form>
  );
}
