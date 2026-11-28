"use client";

import Link from "@/components/ui/Link";
import { ArrowRight } from "lucide-react";
import type { Excursion } from "@/cms/types";
import { useSite } from "@/components/site/SiteProvider";
import { formatDate } from "@/lib/format";
import { FeasibilityNote } from "@/components/trip/FeasibilityNote";
import { TimeAshoreFields } from "@/components/trip/TimeAshoreFields";
import { useTrip } from "@/components/trip/TripContext";
import { useDictionary, useLocale } from "@/i18n/LocaleProvider";

/** Sticky desktop enquiry panel for an excursion page. */
export function EnquiryPanel({ excursion }: { excursion: Excursion }) {
  const { trip } = useTrip();
  const locale = useLocale();
  const t = useDictionary();
  const port = useSite().ports.find((p) => p.slug === excursion.port);
  if (!port) return null;
  const href = `/enquire?excursion=${excursion.slug}`;
  const sameTripPort = trip.port === excursion.port;
  return (
    <div className="border border-sand bg-white p-7 shadow-soft">
      <p className="eyebrow">{t.panel.eyebrow}</p>
      <p className="mt-3 font-display text-[1.9rem] leading-tight text-navy">
        {excursion.price ? t.common.fromPrice(excursion.price.currency, excursion.price.from) : t.panel.priceOnRequest}
      </p>
      <p className="mt-1 text-[0.95rem] text-slate">
        {excursion.price ? excursion.price.basis : t.panel.quoted}
      </p>

      {sameTripPort && (trip.date || trip.guests) && (
        <p className="mt-5 border-l-2 border-champagne pl-3 text-[0.95rem] text-charcoal">
          {[port.portName, formatDate(trip.date, locale), trip.guests && t.common.guests(trip.guests)].filter(Boolean).join(" · ")}
        </p>
      )}

      <div className="mt-6 border-t border-sand pt-5">
        <p className="mb-3 font-semibold text-navy">{t.panel.checkTime}</p>
        <TimeAshoreFields compact />
        <div className="mt-4">
          <FeasibilityNote excursion={excursion} />
        </div>
      </div>

      <Link href={href} className="btn btn-primary mt-6 w-full">
        {t.cta.requestAvailability} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
      <p className="mt-3 text-center text-[0.88rem] text-slate">{t.panel.notBooking}</p>
    </div>
  );
}

/** Mobile enquiry bar: compact, fixed to the bottom, with page padding so it never covers content. */
export function MobileEnquiryBar({ excursion }: { excursion: Excursion }) {
  const t = useDictionary();
  return (
    <div className="mobile-enquiry-bar fixed inset-x-0 bottom-0 z-30 border-t border-sand bg-ivory/95 px-4 py-3 backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-4">
        <p className="min-w-0 flex-1 truncate text-[0.95rem] font-semibold text-navy">{excursion.title}</p>
        <Link href={`/enquire?excursion=${excursion.slug}`} className="btn btn-primary min-h-12 shrink-0 px-5">
          {t.cta.requestAvailability}
        </Link>
      </div>
    </div>
  );
}
