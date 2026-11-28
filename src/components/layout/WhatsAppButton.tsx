"use client";

import { usePathname } from "next/navigation";
import { useSite } from "@/components/site/SiteProvider";
import { formatDate } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";
import { stripLocale } from "@/i18n/config";
import { useDictionary, useLocale } from "@/i18n/LocaleProvider";
import { useTrip } from "@/components/trip/TripContext";

/**
 * Floating WhatsApp action. Renders only when NEXT_PUBLIC_WHATSAPP_NUMBER is
 * configured with a verified business number. The message is prefilled with
 * the excursion being viewed and the visitor's saved trip details.
 */
export function WhatsAppButton() {
  const pathname = stripLocale(usePathname());
  const locale = useLocale();
  const t = useDictionary();
  const { trip } = useTrip();
  const { excursions, ports, settings } = useSite();
  const slug = pathname.startsWith("/shore-excursions/") ? pathname.split("/")[2] : null;
  const excursion = slug ? excursions.find((e) => e.slug === slug) : undefined;
  const port = ports.find((p) => p.slug === (excursion?.port ?? trip.port));

  const href = whatsappLink(settings.contact.whatsapp, [
    t.whatsapp.hello,
    excursion && t.whatsapp.excursion(excursion.title),
    port && t.whatsapp.port(port.portName),
    trip.date && t.whatsapp.date(formatDate(trip.date, locale) ?? trip.date),
    trip.guests && t.whatsapp.guests(trip.guests),
  ]);
  if (!href) return null;
  // On excursion pages the mobile enquiry bar sits at the bottom, so lift the button above it.
  const lift = excursion ? "bottom-24 lg:bottom-6" : "bottom-5";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`fixed right-4 z-30 inline-flex h-14 items-center gap-2 rounded-full bg-[#1f7a4d] px-5 font-semibold text-white shadow-lift transition-colors hover:bg-[#17633e] sm:right-6 ${lift}`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="currentColor">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z" />
      </svg>
      <span>WhatsApp</span>
      <span className="sr-only">{t.whatsapp.opens}</span>
    </a>
  );
}
