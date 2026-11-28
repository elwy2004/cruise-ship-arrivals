import type { Locale } from "@/i18n/config";
import { contentTranslations } from "@/cms/seed/translations";

/** Experience types used for filtering and labels. */
export const experienceTypes = [
  { slug: "pyramids", label: "Pyramids & Giza" },
  { slug: "temples-tombs", label: "Temples & tombs" },
  { slug: "city", label: "City sightseeing" },
  { slug: "museums", label: "Museums" },
  { slug: "markets", label: "Markets & local life" },
  { slug: "nile", label: "Nile & landscapes" },
] as const;

export type ExperienceType = (typeof experienceTypes)[number]["slug"];

export function experienceLabel(slug: ExperienceType, locale: Locale): string {
  if (locale !== "en") return contentTranslations[locale].experienceTypes[slug] ?? slug;
  return experienceTypes.find((t) => t.slug === slug)?.label ?? slug;
}

export function getExperienceTypes(locale: Locale): { slug: ExperienceType; label: string }[] {
  return experienceTypes.map((t) => ({ slug: t.slug, label: experienceLabel(t.slug, locale) }));
}

/** Duration bands for the listing filter, based on the upper estimate. */
export const durationBands = [
  { slug: "short", label: "Up to 7 hours", min: 0, max: 7 },
  { slug: "full", label: "7 to 11 hours", min: 7.01, max: 11 },
  { slug: "long", label: "More than 11 hours", min: 11.01, max: Infinity },
] as const;

export type DurationBand = (typeof durationBands)[number]["slug"];

export function durationBandLabel(slug: DurationBand, locale: Locale): string {
  if (locale !== "en") return contentTranslations[locale].durationBands[slug];
  return durationBands.find((b) => b.slug === slug)!.label;
}

/** Physical-demand levels shown on excursion pages. */
export const activityLevels = {
  easy: "Easy pace",
  moderate: "Moderate walking",
  demanding: "Long day, uneven ground",
} as const;

export type ActivityLevel = keyof typeof activityLevels;

export function activityLabel(level: ActivityLevel, locale: Locale): string {
  return locale === "en" ? activityLevels[level] : contentTranslations[locale].activityLevels[level];
}
