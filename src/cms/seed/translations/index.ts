import type { Locale } from "@/i18n/config";
import type { ContentTranslation } from "./types";
import { it } from "./it";
import { es } from "./es";

/** Content in languages other than English (English lives in the content modules). */
export const contentTranslations: Record<Exclude<Locale, "en">, ContentTranslation> = { it, es };
