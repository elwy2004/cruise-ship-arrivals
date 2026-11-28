import type { Excursion } from "@/cms/types";
import { localeTags, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export function formatDuration(d: Excursion["duration"], locale: Locale): string {
  // Overnight programmes are counted in days (48 hours = 2 days).
  if (d.minHours >= 24) return getDictionary(locale).format.days(Math.round(d.minHours / 24));
  const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".5", "½"));
  const range = d.minHours === d.maxHours ? fmt(d.minHours) : `${fmt(d.minHours)}–${fmt(d.maxHours)}`;
  return getDictionary(locale).format.hours(range);
}

export function durationLabel(d: Excursion["duration"], locale: Locale): string {
  const duration = formatDuration(d, locale);
  return d.status === "estimate" ? getDictionary(locale).format.about(duration) : duration;
}

/** Formats an ISO date (YYYY-MM-DD) for display without timezone shifts. */
export function formatDate(iso: string | undefined | null, locale: Locale): string | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString(localeTags[locale], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
