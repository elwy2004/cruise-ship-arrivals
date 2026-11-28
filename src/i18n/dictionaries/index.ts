import type { Locale } from "../config";
import { en, type Dictionary } from "./en";
import { it } from "./it";
import { es } from "./es";

export type { Dictionary };

const dictionaries: Record<Locale, Dictionary> = { en, it, es };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
