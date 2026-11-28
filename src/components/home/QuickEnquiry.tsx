"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useSite } from "@/components/site/SiteProvider";
import { localizePath } from "@/i18n/config";
import { useDictionary, useLocale } from "@/i18n/LocaleProvider";
import { todayIso } from "@/lib/enquiry";
import { useTrip } from "@/components/trip/TripContext";

/** Short first step of the enquiry. Continues on /enquire with these details filled in. */
export function QuickEnquiry() {
  const router = useRouter();
  const { trip, ready, updateTrip } = useTrip();
  const locale = useLocale();
  const t = useDictionary();
  const { ports } = useSite();
  const id = useId();
  const [port, setPort] = useState("");
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState("2");
  const [error, setError] = useState<string | null>(null);
  const [minDate, setMinDate] = useState<string | undefined>();

  useEffect(() => {
    if (!ready) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPort(trip.port);
    setDate(trip.date);
    if (trip.guests) setGuests(trip.guests);
    setMinDate(todayIso());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!port) {
      setError(t.quickEnquiry.portError);
      document.getElementById(`${id}-port`)?.focus();
      return;
    }
    updateTrip({ port: port as typeof trip.port, date, guests });
    router.push(localizePath(locale, "/enquire"));
  }

  const label = "block text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-slate mb-1.5";
  return (
    <form onSubmit={submit} noValidate aria-label={t.quickEnquiry.label} className="grid gap-5 bg-ivory p-6 text-charcoal shadow-lift sm:grid-cols-2 sm:p-8">
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-port`} className={label}>{t.quickEnquiry.port}</label>
        <select
          id={`${id}-port`}
          className="control"
          value={port}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          onChange={(e) => {
            setPort(e.target.value);
            setError(null);
          }}
        >
          <option value="">{t.quickEnquiry.selectPort}</option>
          {ports.map((p) => (
            <option key={p.slug} value={p.slug}>{p.portName}</option>
          ))}
        </select>
        {error && <p id={`${id}-err`} className="field-error">{error}</p>}
      </div>
      <div>
        <label htmlFor={`${id}-date`} className={label}>{t.quickEnquiry.date}</label>
        <input id={`${id}-date`} type="date" className="control" min={minDate} value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div>
        <label htmlFor={`${id}-guests`} className={label}>{t.quickEnquiry.travellers}</label>
        <input
          id={`${id}-guests`}
          type="number"
          inputMode="numeric"
          min={1}
          max={60}
          className="control"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
        />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className="btn btn-primary w-full">
          {t.quickEnquiry.continue} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <p className="mt-3 text-[0.9rem] text-slate">{t.quickEnquiry.next}</p>
      </div>
    </form>
  );
}
