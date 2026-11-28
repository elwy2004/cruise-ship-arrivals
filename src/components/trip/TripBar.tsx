"use client";

import Link from "@/components/ui/Link";
import { useSite } from "@/components/site/SiteProvider";
import { formatDate } from "@/lib/format";
import { useTrip } from "./TripContext";
import { useDictionary, useLocale } from "@/i18n/LocaleProvider";

/** Reminds visitors of the trip details they entered in the finder. */
export function TripBar() {
  const { trip, ready, clearTrip } = useTrip();
  const locale = useLocale();
  const t = useDictionary();
  const { ports } = useSite();
  if (!ready || (!trip.port && !trip.date && !trip.guests)) return null;
  const port = ports.find((p) => p.slug === trip.port);
  const parts = [port?.portName, formatDate(trip.date, locale), trip.guests && t.common.guests(trip.guests)].filter(Boolean);
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-l-2 border-champagne bg-white px-4 py-3 shadow-soft">
      <p className="text-[0.98rem] text-charcoal">
        <span className="font-semibold text-navy">{t.tripBar.yourTrip}</span> {parts.join(" · ")}
      </p>
      <div className="flex items-center gap-4 text-[0.92rem] font-semibold">
        <Link href="/#finder" className="text-teal-deep underline underline-offset-4">{t.common.edit}</Link>
        <button type="button" onClick={clearTrip} className="min-h-10 text-slate underline underline-offset-4 hover:text-navy">
          {t.common.clear}
        </button>
      </div>
    </div>
  );
}
