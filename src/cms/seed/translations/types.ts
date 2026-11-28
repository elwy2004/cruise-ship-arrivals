import type { Excursion } from "../excursions";
import type { Faq } from "../faqs";
import type { Home } from "../home";
import type { PhotoKey } from "../images";
import type { Port, PortSlug } from "../ports";
import type { ActivityLevel, DurationBand, ExperienceType } from "@/content/taxonomy";

/** Every text field of an excursion; structure (slug, port, photos, timings) is shared. */
export type ExcursionText = Pick<
  Excursion,
  | "title"
  | "destinations"
  | "hook"
  | "overview"
  | "highlights"
  | "itinerary"
  | "inclusions"
  | "exclusions"
  | "pickup"
  | "returnPlanning"
  | "accessibility"
  | "faqs"
>;

export type PortText = Pick<
  Port,
  "name" | "portName" | "coast" | "focus" | "intro" | "headline" | "story" | "gateways" | "transfer" | "planningNotes"
>;

/** A complete translation of the site content. Missing entries fail the type check. */
export type ContentTranslation = {
  excursions: Record<string, ExcursionText>;
  ports: Record<PortSlug, PortText>;
  home: Home;
  faqs: Faq[];
  experienceTypes: Record<ExperienceType, string>;
  durationBands: Record<DurationBand, string>;
  activityLevels: Record<ActivityLevel, string>;
  photos: Record<PhotoKey, { alt: string; location: string }>;
};
